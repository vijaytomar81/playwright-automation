import type { Page } from "@playwright/test";
import { EmailVerificationLocators } from "./email-verification.locators";

/** Direct UI actions for the VerifyAccount page. */
export class EmailVerification {
    readonly locators: EmailVerificationLocators;

    constructor(page: Page) {
        this.locators = new EmailVerificationLocators(page);
    }

    async fillVerifyEmail(value: string): Promise<void> {
        await this.locators.verifyEmail.fill(value);
    }
    async clickNextButton(): Promise<void> {
        await this.locators.nextButton.click();
    }
}
