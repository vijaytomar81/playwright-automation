import type { Locator, Page } from "@playwright/test";

/** Locators for the Customer Portal cookie consent popup. */
export class ManageCookiePopupLocators {
    readonly acceptAllBtn: Locator;
    readonly rejectAllBtn: Locator;
    readonly manageCookiesBtn: Locator;

    constructor(page: Page) {
        this.acceptAllBtn = page.getByRole("button", { name: "Accept All" });
        this.rejectAllBtn = page.getByRole("button", { name: "Reject All" });
        this.manageCookiesBtn = page.getByRole("button", { name: "Manage Cookies" });
    }
}
