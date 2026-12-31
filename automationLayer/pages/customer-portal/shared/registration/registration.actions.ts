import type { Page } from "@playwright/test";
import { RegistrationLocators } from "./registration.locators";

/** Direct UI actions for the CreateAccount page. */
export class Registration {
    readonly locators: RegistrationLocators;

    constructor(page: Page) {
        this.locators = new RegistrationLocators(page);
    }

    async clickCreatePassword(): Promise<void> {
        await this.locators.createPassword.click();
    }
    async clickConfirmPassword(): Promise<void> {
        await this.locators.confirmPassword.click();
    }
    async fillCreateAccount(value: string): Promise<void> {
        await this.locators.createAccount.fill(value);
    }
    async clickChangeEmailLink(): Promise<void> {
        await this.locators.changeEmailLink.click();
    }
    async fillChangeEmailTextBox(value: string): Promise<void> {
        await this.locators.changeEmailTextBox.fill(value);
    }
}
