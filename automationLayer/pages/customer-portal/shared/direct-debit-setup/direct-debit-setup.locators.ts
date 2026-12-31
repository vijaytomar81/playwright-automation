import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the DirectDebit page. */
export class DirectDebitSetupLocators {
    readonly accountNumber: Locator;
    readonly sortCodeFirstPart: Locator;
    readonly sortCodeSecondPart: Locator;
    readonly sortCodeThirdPart: Locator;
    readonly renewalPaymentDay: Locator;
    readonly confirmationDetailsCorrect: Locator;
    readonly yesMyDetailsAreCorrect: Locator;
    readonly confirmStatementCheckbox: Locator;
    readonly saveDirectDebitDetails: Locator;
    readonly agentPortalStatement: Locator;

    constructor(protected readonly page: Page) {
        this.accountNumber = page.locator("#directDebitAccountNumberCollapseLabelOutput");
        this.sortCodeFirstPart = page.locator("#sortCodeInputWithInfoQuestionmonthPart");
        this.sortCodeSecondPart = page.locator("#sortCodeInputWithInfoQuestionrandomPart");
        this.sortCodeThirdPart = page.locator("#sortCodeInputWithInfoQuestionrandomPart");
        this.renewalPaymentDay = page.getByLabel("Which day of the month should");
        this.confirmationDetailsCorrect = page
            .locator("label")
            .filter({ hasText: "I confirm, the name of the" });
        this.yesMyDetailsAreCorrect = page.getByRole("button", {
            name: "Yes, my details are correct"
        });
        this.confirmStatementCheckbox = page
            .locator("label")
            .filter({ hasText: "I confirm the above statement" });
        this.saveDirectDebitDetails = page.getByRole("button", {
            name: "Save Direct Debit details"
        });
        this.agentPortalStatement = page.getByText("I am also the only person");
    }
}
