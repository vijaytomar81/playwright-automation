import type { Page } from "@playwright/test";
import { DirectDebitSetupLocators } from "./direct-debit-setup.locators";

/** Direct UI actions for the DirectDebit page. */
export class DirectDebitSetup {
    readonly locators: DirectDebitSetupLocators;

    constructor(page: Page) {
        this.locators = new DirectDebitSetupLocators(page);
    }

    async fillAccountNumber(value: string): Promise<void> {
        await this.locators.accountNumber.fill(value);
    }
    async clickSortCodeFirstPart(): Promise<void> {
        await this.locators.sortCodeFirstPart.click();
    }
    async clickSortCodeSecondPart(): Promise<void> {
        await this.locators.sortCodeSecondPart.click();
    }
    async clickSortCodeThirdPart(): Promise<void> {
        await this.locators.sortCodeThirdPart.click();
    }
    async clickRenewalPaymentDay(): Promise<void> {
        await this.locators.renewalPaymentDay.click();
    }
    async clickConfirmationDetailsCorrect(): Promise<void> {
        await this.locators.confirmationDetailsCorrect.click();
    }
    async clickYesMyDetailsAreCorrect(): Promise<void> {
        await this.locators.yesMyDetailsAreCorrect.click();
    }
    async clickConfirmStatementCheckbox(): Promise<void> {
        await this.locators.confirmStatementCheckbox.click();
    }
    async clickSaveDirectDebitDetails(): Promise<void> {
        await this.locators.saveDirectDebitDetails.click();
    }
    async clickAgentPortalStatement(): Promise<void> {
        await this.locators.agentPortalStatement.click();
    }
}
