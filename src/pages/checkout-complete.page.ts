import type { Locator, Page } from "@playwright/test";

export class CheckoutCompletePage {
  readonly pageTitle: Locator;
  readonly confirmationMessage: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.pageTitle = page.getByText("Checkout: Complete!", {
      exact: true,
    });
    this.confirmationMessage = page.getByText("Thank you for your order!", { exact: true });
    this.backHomeButton = page.getByRole("button", {
      name: "Back Home",
    });
  }
}
