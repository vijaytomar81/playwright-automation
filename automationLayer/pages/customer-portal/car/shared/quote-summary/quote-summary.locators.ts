import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the QuoteSummary page. */
export class QuoteSummaryLocators {
    readonly tcCheckbox: Locator;
    readonly agentPortalAgreeToTermsAndConditions: Locator;
    readonly emailPreference: Locator;
    readonly optOutHereDropdown: Locator;
    readonly optOutCheckbox: Locator;
    readonly optOutPopUpDontAutoRenew: Locator;
    readonly carRegNumber: Locator;
    readonly yesButton: Locator;

    constructor(protected readonly page: Page) {
        this.tcCheckbox = page.locator('label[for="termsAndConditionsCheckbox"]');
        this.agentPortalAgreeToTermsAndConditions = page.getByText(/Just to confirm/i);
        this.emailPreference = page.getByText("Email", { exact: true }).first();
        this.optOutHereDropdown = page.getByText("Opt out here");
        this.optOutCheckbox = page
            .locator("label")
            .filter({ hasText: "By automatically renewing" })
            .locator("div")
            .first();
        this.optOutPopUpDontAutoRenew = page.getByRole("button", {
            name: "I don't want to auto-renew"
        });
        this.carRegNumber = page.locator("#registrationNumber");
        this.yesButton = page.getByText("Yes");
    }
}
