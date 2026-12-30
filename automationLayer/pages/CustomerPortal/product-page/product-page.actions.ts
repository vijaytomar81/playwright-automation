import type { Page } from "@playwright/test";
import { ProductPageLocators } from "./product-page.locators";

/** Actions for the Customer Portal product selection page. */
export class ProductPageActions {
    private readonly locators: ProductPageLocators;

    constructor(page: Page) {
        this.locators = new ProductPageLocators(page);
    }

    async selectCarQuote(): Promise<void> {
        await this.locators.carQuoteBtn.click();
    }

    async selectHomeQuote(): Promise<void> {
        await this.locators.homeQuoteBtn.click();
    }
}
