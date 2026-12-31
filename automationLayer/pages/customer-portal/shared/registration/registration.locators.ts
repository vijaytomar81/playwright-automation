import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the CreateAccount page. */
export class RegistrationLocators {
    readonly createPassword: Locator;
    readonly confirmPassword: Locator;
    readonly createAccount: Locator;
    readonly changeEmailLink: Locator;
    readonly changeEmailTextBox: Locator;

    constructor(protected readonly page: Page) {
        this.createPassword = page.locator("#password");
        this.confirmPassword = page.locator("#password-confirm");
        this.createAccount = page.locator("#register-form-submit");
        this.changeEmailLink = page.locator("#change-email-link");
        this.changeEmailTextBox = page.locator("#email");
    }
}
