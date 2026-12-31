import type { Page } from "@playwright/test";
import { QuoteSummaryLocators } from "./quote-summary.locators";

/** Direct UI actions for the QuoteSummary page. */
export class QuoteSummary {
    readonly locators: QuoteSummaryLocators;

    constructor(page: Page) {
        this.locators = new QuoteSummaryLocators(page);
    }

    async clickTcCheckbox(): Promise<void> {
        await this.locators.tcCheckbox.click();
    }
    async clickAgentPortalAgreeToTermsAndConditions(): Promise<void> {
        await this.locators.agentPortalAgreeToTermsAndConditions.click();
    }
    async clickEmailPreference(): Promise<void> {
        await this.locators.emailPreference.click();
    }
    async selectOptionOptOutHereDropdown(value: string): Promise<void> {
        await this.locators.optOutHereDropdown.selectOption(value);
    }
    async clickOptOutCheckbox(): Promise<void> {
        await this.locators.optOutCheckbox.click();
    }
    async clickOptOutPopUpDontAutoRenew(): Promise<void> {
        await this.locators.optOutPopUpDontAutoRenew.click();
    }
    async fillCarRegNumber(value: string): Promise<void> {
        await this.locators.carRegNumber.fill(value);
    }
    async clickYesButton(): Promise<void> {
        await this.locators.yesButton.click();
    }
}
