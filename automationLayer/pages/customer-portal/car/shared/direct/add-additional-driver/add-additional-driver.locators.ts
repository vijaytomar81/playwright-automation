import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the AddAdditionalDriver page. */
export class AddAdditionalDriverLocators {
    readonly addAdditionalDriverCheckbox: Locator;

    constructor(protected readonly page: Page) {
        this.addAdditionalDriverCheckbox = page.locator("div.custom-control.custom-radio");
    }
}
