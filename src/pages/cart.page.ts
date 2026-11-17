import type { Locator, Page } from "@playwright/test";

export class CartPage {
  readonly pageTitle: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.pageTitle = page.getByText("Your Cart", { exact: true });
    this.cartItems = page.locator(".cart_item");
    this.checkoutButton = page.getByRole("button", { name: "Checkout" });
  }

  getProduct(productName: string): Locator {
    return this.cartItems.filter({ hasText: productName });
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
