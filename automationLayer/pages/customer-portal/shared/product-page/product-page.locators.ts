import type { Locator, Page } from "@playwright/test";

/** Locators for the Customer Portal product selection page. */
export class ProductPageLocators {
    readonly getANewQuoteHeading: Locator;
    readonly carQuoteBtn: Locator;
    readonly homeQuoteBtn: Locator;

    constructor(page: Page) {
        this.getANewQuoteHeading = page.getByRole("heading", { name: "Get a new quote" });
        this.carQuoteBtn = page.getByRole("button", { name: "Car quote" });
        this.homeQuoteBtn = page.getByRole("button", { name: "Home quote" });
    }
}
