import type { Page } from "@playwright/test";
import { ManageCookiePopupLocators } from "./manage-cookie-popup.locators";

/** Actions for the Customer Portal cookie consent popup. */
export class ManageCookiePopupActions {
    private readonly locators: ManageCookiePopupLocators;

    constructor(page: Page) {
        this.locators = new ManageCookiePopupLocators(page);
    }

    async acceptAllCookies(): Promise<void> {
        await this.locators.acceptAllBtn.click();
    }

    async rejectAllCookies(): Promise<void> {
        await this.locators.rejectAllBtn.click();
    }

    async openCookieSettings(): Promise<void> {
        await this.locators.manageCookiesBtn.click();
    }
}
