import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the NCDDetails page. */
export class NoClaimDiscountLocators {
    readonly ncdYearsQuestionDropdown: Locator;
    readonly protectNCD: Locator;

    constructor(protected readonly page: Page) {
        this.ncdYearsQuestionDropdown = page.locator("#ncdYearsQuestion");
        this.protectNCD = page.getByRole("group");
    }
}
