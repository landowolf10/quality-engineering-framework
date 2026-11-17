import type { Locator, Page } from "@playwright/test";

export class InventoryPage {
  readonly pageTitle: Locator;
  readonly inventoryItems: Locator;
  readonly shoppingCart: Locator;

  constructor(private readonly page: Page) {
    this.pageTitle = page.getByText("Products", { exact: true });
    this.inventoryItems = page.locator(".inventory_item");
    this.shoppingCart = page.locator(".shopping_cart_link");
  }

  async addProductToCart(productName: string): Promise<void> {
    const product = this.inventoryItems.filter({
      hasText: productName,
    });

    await product.getByRole("button", { name: "Add to cart" }).click();
  }

  async openCart(): Promise<void> {
    await this.shoppingCart.click();
  }
}
