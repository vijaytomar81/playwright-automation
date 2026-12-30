import type { Page } from "@playwright/test";
import { ApplicationVersionLocators } from "./application-version.locators";

/** Actions for reading the displayed application version. */
export class ApplicationVersionActions {
    private readonly locators: ApplicationVersionLocators;

    constructor(page: Page) {
        this.locators = new ApplicationVersionLocators(page);
    }

    async getApplicationVersion(): Promise<string> {
        return (await this.locators.applicationVersion.textContent())?.trim() ?? "";
    }
}
