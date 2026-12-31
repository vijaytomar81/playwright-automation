import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the Quote page. */
export class YourQuoteDetailsLocators {
    readonly drivingLicenceQuestion: Locator;
    readonly drivingLicenceHandyYes: Locator;
    readonly drivingLicenceFirstPart: Locator;
    readonly drivingLicenceSecondPart: Locator;
    readonly continueToQuoteButton: Locator;
    readonly OkIUnderstandButton: Locator;
    readonly tierClass: Locator;
    readonly monthlyPayment: Locator;
    readonly annualPayment: Locator;
    readonly optionalExtraBreakDownYes: Locator;
    readonly optionalExtraBreakDownNo: Locator;
    readonly breakDownCoverLevel: Locator;
    readonly breakDownCoverAddButton: Locator;
    readonly breakDownCover: Locator;
    readonly breakDownCoverAlreadySelected: Locator;
    readonly pncdTitle: Locator;
    readonly optionalExtraNCDYes: Locator;
    readonly optionalExtraNCDNo: Locator;
    readonly optionalExtraMLEYes: Locator;
    readonly optionalExtraMLENo: Locator;
    readonly mleAlreadySelectedNo: Locator;
    readonly optionalExtraGHCYes: Locator;
    readonly optionalExtraGHCNo: Locator;
    readonly dontSwitchToBritanniaPremier: Locator;
    readonly ghcOption: Locator;
    readonly addGHCOption: Locator;
    readonly addAnotherDriver: Locator;
    readonly britanniaEssentialsCover: Locator;
    readonly britanniaCover: Locator;
    readonly britanniaCoverPremier: Locator;
    readonly voluntaryExcess: Locator;
    readonly ghcPopupMessage: Locator;
    readonly tierSelected: Locator;
    readonly coverStartDateSelected: Locator;
    readonly paymentTypeSelected: Locator;
    readonly breakDownOptionSelected: Locator;
    readonly pncdOptionSelected: Locator;
    readonly mleOptionSelectedForGold: Locator;
    readonly mleOptionSelectedForBronzeOrSilver: Locator;
    readonly ghcOptionSelectedForGold: Locator;
    readonly ghcOptionSelectedForBronzeOrSilver: Locator;
    readonly quotePrice: Locator;
    readonly monthlyPaymentDetails: Locator;
    readonly monthlyInstallment: Locator;
    readonly coverstartDateValue: Locator;
    readonly coverEndDateValue: Locator;
    readonly quoteRefNumber: Locator;
    readonly vrn: Locator;
    readonly nextButton: Locator;

    constructor(protected readonly page: Page) {
        this.drivingLicenceQuestion = page
            .locator(".h2")
            .getByText("We need your driving licence number to continue");
        this.drivingLicenceHandyYes = page.locator("label[for='drivingLicenceHandytrue']");
        this.drivingLicenceFirstPart = page.locator(
            "#partialDrivingLicenceNumberQuestionmonthPart"
        );
        this.drivingLicenceSecondPart = page.locator(
            "#partialDrivingLicenceNumberQuestionrandomPart"
        );
        this.continueToQuoteButton = page.locator("#continueButton");
        this.OkIUnderstandButton = page.getByText("Ok, I understand");
        this.tierClass = page.locator(".tier-name");
        this.monthlyPayment = page.getByText("Monthly", { exact: true }).nth(1);
        this.annualPayment = page.getByText("Annually", { exact: true });
        this.optionalExtraBreakDownYes = page.locator("#optional-extra-breakdown-cover-btn");
        this.optionalExtraBreakDownNo = page.locator(
            "#optional-extra-breakdown-cover-btn-no-thanks"
        );
        this.breakDownCoverLevel = page.locator(".breakdown-cover-level-radio__level");
        this.breakDownCoverAddButton = page.locator(".addon-level-select-modal__btn-add");
        this.breakDownCover = page.locator("#breakdownCover");
        this.breakDownCoverAlreadySelected = page.locator("#edit-breakdown-cover");
        this.pncdTitle = page.locator("#optional-extra-protected-ncd .optional-extra__title");
        this.optionalExtraNCDYes = page.locator("#optional-extra-protected-ncd").nth(1);
        this.optionalExtraNCDNo = page.locator("#optional-extra-protected-ncd-no-thanks");
        this.optionalExtraMLEYes = page
            .locator("#motorLegalExpenses")
            .locator("#optional-extra-mle");
        this.optionalExtraMLENo = page
            .locator("#motorLegalExpenses")
            .getByRole("button", { name: "No, thanks" });
        this.mleAlreadySelectedNo = page
            .locator("#optional-extra-mle-no-thanks")
            .getByText("Not added");
        this.optionalExtraGHCYes = page
            .locator("#courtesyCar")
            .getByRole("button", { name: "Add" });
        this.optionalExtraGHCNo = page
            .locator("#courtesyCar")
            .getByRole("button", { name: "No, thanks" });
        this.dontSwitchToBritanniaPremier = page.locator('button[class="btn btn-back"]', {
            hasText: "No, thanks"
        });
        this.ghcOption = page.locator(".addon-level-radio__level");
        this.addGHCOption = page.locator(".addon-level-select-modal__btn-add");
        this.addAnotherDriver = page.locator("#editMainDriver");
        this.britanniaEssentialsCover = page.locator("#selectBRITANNIA_ESSENTIALS");
        this.britanniaCover = page.locator("#selectBRITANNIA");
        this.britanniaCoverPremier = page.locator("#selectBRITANNIA_PREMIER");
        this.voluntaryExcess = page.locator("#carExcess");
        this.ghcPopupMessage = page.getByText("Because of the changes you've made...");
        this.tierSelected = page.locator(
            'div[class="col tier-input input-selected cursor-pointer"] .tier-name'
        );
        this.coverStartDateSelected = page.locator('label[for="datePickerCalendar"]');
        this.paymentTypeSelected = page.locator('span[class="fs-18"]');
        this.breakDownOptionSelected = page.locator(
            "//button[@id='edit-breakdown-cover' and text()='Added']"
        );
        this.pncdOptionSelected = page.locator(
            "//button[@id='optional-extra-protected-ncd' and @class='optional-extra-toggle-button  optional-extra-toggle-button--added']"
        );
        this.mleOptionSelectedForGold = page.locator(
            "//div[@id='motorLegalExpenses' and @class='optional-extra optional-extra--added ']//div[text()='Included as standard']"
        );
        this.mleOptionSelectedForBronzeOrSilver = page.locator(
            "//div[@id='motorLegalExpenses' and @class='optional-extra optional-extra--added ']"
        );
        this.ghcOptionSelectedForBronzeOrSilver = page.locator(
            "//div[@id='courtesyCar' and @class='optional-extra optional-extra--added ']"
        );
        this.ghcOptionSelectedForGold = page.locator(
            "//div[@id='courtesyCar' and @class='optional-extra optional-extra--added ']//div[text()='Included as standard']"
        );
        this.quotePrice = page.locator('h2[class="mt-3 mb-0 tier-premium"]');
        this.monthlyPaymentDetails = page.locator(
            "//table[@class='payment-choice-table mb-3']//tr//td[2]"
        );
        this.monthlyInstallment = page.locator(
            "(//table[@class='payment-choice-table mb-3']//tr//td[2])[2]"
        );
        this.coverstartDateValue = page.locator('label[for="datePickerCalendar"]');
        this.coverEndDateValue = page.locator(".cover-expiry-date span");
        this.quoteRefNumber = page.locator('span[class="ref-num"]');
        this.vrn = page.locator('div[class="number-plate-preview mb-3"]');
        this.nextButton = page.locator("#navigatorNext");
    }
}
