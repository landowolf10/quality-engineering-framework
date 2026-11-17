import type { Locator, Page } from "@playwright/test";

export class CheckoutOverviewPage {
  readonly pageTitle: Locator;
  readonly summaryItems: Locator;
  readonly finishButton: Locator;
  readonly totalLabel: Locator;

  constructor(page: Page) {
    this.pageTitle = page.getByText("Checkout: Overview", {
      exact: true,
    });
    this.summaryItems = page.locator(".cart_item");
    this.finishButton = page.getByRole("button", { name: "Finish" });
    this.totalLabel = page.locator(".summary_total_label");
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
