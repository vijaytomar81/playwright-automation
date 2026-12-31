import type { Page } from "@playwright/test";
import { CoverStartDateLocators } from "./cover-start-date.locators";

export class CoverStartDate {
    readonly locators: CoverStartDateLocators;

    constructor(page: Page) {
        this.locators = new CoverStartDateLocators(page);
    }

    async waitUntilReady(): Promise<void> {
        await this.locators.calendar.waitFor({ state: "visible" });
    }
}
