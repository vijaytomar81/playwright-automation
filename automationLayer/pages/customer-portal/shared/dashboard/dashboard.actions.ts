import type { Page } from "@playwright/test";
import { DashboardLocators } from "./dashboard.locators";

/** Direct UI actions for the DashboardLanding page. */
export class Dashboard {
    readonly locators: DashboardLocators;

    constructor(page: Page) {
        this.locators = new DashboardLocators(page);
    }

    async clickPolicySummaryTile(): Promise<void> {
        await this.locators.policySummaryTile.click();
    }
    async clickYourCarMakeChangesTile(): Promise<void> {
        await this.locators.yourCarMakeChangesTile.click();
    }
    async clickPaymentTile(): Promise<void> {
        await this.locators.paymentTile.click();
    }
    async clickDocumentsTile(): Promise<void> {
        await this.locators.documentsTile.click();
    }
    async clickMakeAClaimTile(): Promise<void> {
        await this.locators.makeAClaimTile.click();
    }
    async clickMyQuotesTile(): Promise<void> {
        await this.locators.myQuotesTile.click();
    }
    async clickAccountDetailsTile(): Promise<void> {
        await this.locators.accountDetailsTile.click();
    }
    async clickHelpTile(): Promise<void> {
        await this.locators.helpTile.click();
    }
    async clickCancelPolicyTile(): Promise<void> {
        await this.locators.cancelPolicyTile.click();
    }
    async clickMarketingPreferencesTile(): Promise<void> {
        await this.locators.marketingPreferencesTile.click();
    }
    async clickLogoutButton(): Promise<void> {
        await this.locators.logoutButton.click();
    }
    async clickAnnualCover(): Promise<void> {
        await this.locators.annualCover.click();
    }
    async clickDriveawayCover(): Promise<void> {
        await this.locators.driveawayCover.click();
    }
    async clickBackButton(): Promise<void> {
        await this.locators.backButton.click();
    }
}
