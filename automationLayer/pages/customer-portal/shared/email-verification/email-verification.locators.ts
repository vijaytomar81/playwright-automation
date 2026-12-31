import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the VerifyAccount page. */
export class EmailVerificationLocators {
    readonly verifyEmail: Locator;
    readonly nextButton: Locator;

    constructor(protected readonly page: Page) {
        this.verifyEmail = page.locator("#emailVerification");
        this.nextButton = page.locator("#login-verify-form-submit");
    }
}
