import type { Locator, Page } from "@playwright/test";

export class CoverStartDateLocators {
    readonly calendar: Locator;

    constructor(page: Page) {
        this.calendar = page.getByLabel("Choose date from calendar");
    }
}
