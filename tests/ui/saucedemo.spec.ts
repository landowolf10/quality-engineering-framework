import { expect, test } from "@playwright/test";
import { InventoryPage } from "../../src/pages/inventory.page.js";
import { LoginPage } from "../../src/pages/login.page.js";
import { users } from "../data/users.js";
import { CartPage } from "../../src/pages/cart.page.js";
import { CheckoutCompletePage } from "../../src/pages/checkout-complete.page.js";
import { CheckoutInformationPage } from "../../src/pages/checkout-information.page.js";
import { CheckoutOverviewPage } from "../../src/pages/checkout-overview.page.js";
import { checkoutData } from "../data/checkout.js";

test("@smoke user can log in and view the inventory", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.navigate();
  await expect(loginPage.usernameInput).toBeVisible();

  await loginPage.login(users.standard.username, users.standard.password);

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(inventoryPage.pageTitle).toBeVisible();
  await expect(inventoryPage.inventoryItems).toHaveCount(6);
});

test("@regression login is rejected with an incorrect password", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.navigate();
  await loginPage.login(users.invalidPassword.username, users.invalidPassword.password);

  await expect(loginPage.errorMessage).toHaveText(
    "Epic sadface: Username and password do not match any user in this service",
  );
});

test("@regression locked out user cannot log in", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.navigate();
  await loginPage.login(users.lockedOut.username, users.lockedOut.password);

  await expect(loginPage.errorMessage).toHaveText(
    "Epic sadface: Sorry, this user has been locked out.",
  );
});

test("@smoke user can add a product to the cart", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  await loginPage.navigate();
  await loginPage.login(users.standard.username, users.standard.password);

  await expect(inventoryPage.pageTitle).toBeVisible();

  await inventoryPage.addProductToCart("Sauce Labs Backpack");
  await inventoryPage.openCart();

  await expect(cartPage.pageTitle).toBeVisible();
  await expect(cartPage.getProduct("Sauce Labs Backpack")).toBeVisible();
  await expect(cartPage.cartItems).toHaveCount(1);
});

test("@smoke user can complete a purchase", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);
  const informationPage = new CheckoutInformationPage(page);
  const overviewPage = new CheckoutOverviewPage(page);
  const completePage = new CheckoutCompletePage(page);

  await loginPage.navigate();
  await loginPage.login(users.standard.username, users.standard.password);

  await inventoryPage.addProductToCart("Sauce Labs Backpack");
  await inventoryPage.openCart();

  await expect(cartPage.getProduct("Sauce Labs Backpack")).toBeVisible();

  await cartPage.checkout();

  await informationPage.fillInformation(
    checkoutData.customer.firstName,
    checkoutData.customer.lastName,
    checkoutData.customer.postalCode,
  );

  await informationPage.continue();

  await expect(overviewPage.pageTitle).toBeVisible();
  await expect(overviewPage.summaryItems).toHaveCount(1);
  await expect(overviewPage.summaryItems).toContainText("Sauce Labs Backpack");
  await expect(overviewPage.totalLabel).toContainText("Total:");

  await overviewPage.finish();

  await expect(completePage.pageTitle).toBeVisible();
  await expect(completePage.confirmationMessage).toBeVisible();
});
