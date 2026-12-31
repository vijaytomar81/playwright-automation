import type { Locator, Page } from "@playwright/test";

/** Locator for the displayed Customer Portal application version. */
export class ApplicationVersionLocators {
    readonly applicationVersion: Locator;

    constructor(page: Page) {
        this.applicationVersion = page.locator("#versionDisplayContainer b");
    }
}
