import type { Page } from "@playwright/test";
import { YourQuoteDetailsLocators } from "./your-quote-details.locators";

/** Direct UI actions for the Quote page. */
export class YourQuoteDetails {
    readonly locators: YourQuoteDetailsLocators;

    constructor(page: Page) {
        this.locators = new YourQuoteDetailsLocators(page);
    }

    async clickDrivingLicenceQuestion(): Promise<void> {
        await this.locators.drivingLicenceQuestion.click();
    }
    async clickDrivingLicenceHandyYes(): Promise<void> {
        await this.locators.drivingLicenceHandyYes.click();
    }
    async clickDrivingLicenceFirstPart(): Promise<void> {
        await this.locators.drivingLicenceFirstPart.click();
    }
    async clickDrivingLicenceSecondPart(): Promise<void> {
        await this.locators.drivingLicenceSecondPart.click();
    }
    async clickContinueToQuoteButton(): Promise<void> {
        await this.locators.continueToQuoteButton.click();
    }
    async clickTierClass(): Promise<void> {
        await this.locators.tierClass.click();
    }
    async clickMonthlyPayment(): Promise<void> {
        await this.locators.monthlyPayment.click();
    }
    async clickAnnualPayment(): Promise<void> {
        await this.locators.annualPayment.click();
    }
    async clickOptionalExtraBreakDownYes(): Promise<void> {
        await this.locators.optionalExtraBreakDownYes.click();
    }
    async clickOptionalExtraBreakDownNo(): Promise<void> {
        await this.locators.optionalExtraBreakDownNo.click();
    }
    async clickBreakDownCoverLevel(): Promise<void> {
        await this.locators.breakDownCoverLevel.click();
    }
    async clickBreakDownCoverAddButton(): Promise<void> {
        await this.locators.breakDownCoverAddButton.click();
    }
    async clickBreakDownCover(): Promise<void> {
        await this.locators.breakDownCover.click();
    }
    async clickBreakDownCoverAlreadySelected(): Promise<void> {
        await this.locators.breakDownCoverAlreadySelected.click();
    }
    async clickPncdTitle(): Promise<void> {
        await this.locators.pncdTitle.click();
    }
    async clickOptionalExtraNCDYes(): Promise<void> {
        await this.locators.optionalExtraNCDYes.click();
    }
    async clickOptionalExtraNCDNo(): Promise<void> {
        await this.locators.optionalExtraNCDNo.click();
    }
    async clickOptionalExtraMLEYes(): Promise<void> {
        await this.locators.optionalExtraMLEYes.click();
    }
    async clickOptionalExtraMLENo(): Promise<void> {
        await this.locators.optionalExtraMLENo.click();
    }
    async clickMleAlreadySelectedNo(): Promise<void> {
        await this.locators.mleAlreadySelectedNo.click();
    }
    async clickOptionalExtraGHCYes(): Promise<void> {
        await this.locators.optionalExtraGHCYes.click();
    }
    async clickOptionalExtraGHCNo(): Promise<void> {
        await this.locators.optionalExtraGHCNo.click();
    }
    async clickDontSwitchToBritanniaPremier(): Promise<void> {
        await this.locators.dontSwitchToBritanniaPremier.click();
    }
    async clickGhcOption(): Promise<void> {
        await this.locators.ghcOption.click();
    }
    async clickAddGHCOption(): Promise<void> {
        await this.locators.addGHCOption.click();
    }
    async clickAddAnotherDriver(): Promise<void> {
        await this.locators.addAnotherDriver.click();
    }
    async clickBritanniaEssentialsCover(): Promise<void> {
        await this.locators.britanniaEssentialsCover.click();
    }
    async clickBritanniaCover(): Promise<void> {
        await this.locators.britanniaCover.click();
    }
    async clickBritanniaCoverPremier(): Promise<void> {
        await this.locators.britanniaCoverPremier.click();
    }
    async clickVoluntaryExcess(): Promise<void> {
        await this.locators.voluntaryExcess.click();
    }
    async clickGhcPopupMessage(): Promise<void> {
        await this.locators.ghcPopupMessage.click();
    }
    async clickTierSelected(): Promise<void> {
        await this.locators.tierSelected.click();
    }
    async clickCoverStartDateSelected(): Promise<void> {
        await this.locators.coverStartDateSelected.click();
    }
    async clickPaymentTypeSelected(): Promise<void> {
        await this.locators.paymentTypeSelected.click();
    }
    async clickBreakDownOptionSelected(): Promise<void> {
        await this.locators.breakDownOptionSelected.click();
    }
    async clickPncdOptionSelected(): Promise<void> {
        await this.locators.pncdOptionSelected.click();
    }
    async clickMleOptionSelectedForGold(): Promise<void> {
        await this.locators.mleOptionSelectedForGold.click();
    }
    async clickMleOptionSelectedForBronzeOrSilver(): Promise<void> {
        await this.locators.mleOptionSelectedForBronzeOrSilver.click();
    }
    async clickGhcOptionSelectedForGold(): Promise<void> {
        await this.locators.ghcOptionSelectedForGold.click();
    }
    async clickGhcOptionSelectedForBronzeOrSilver(): Promise<void> {
        await this.locators.ghcOptionSelectedForBronzeOrSilver.click();
    }
    async clickQuotePrice(): Promise<void> {
        await this.locators.quotePrice.click();
    }
    async clickMonthlyPaymentDetails(): Promise<void> {
        await this.locators.monthlyPaymentDetails.click();
    }
    async clickMonthlyInstallment(): Promise<void> {
        await this.locators.monthlyInstallment.click();
    }
    async clickCoverstartDateValue(): Promise<void> {
        await this.locators.coverstartDateValue.click();
    }
    async clickCoverEndDateValue(): Promise<void> {
        await this.locators.coverEndDateValue.click();
    }
    async fillQuoteRefNumber(value: string): Promise<void> {
        await this.locators.quoteRefNumber.fill(value);
    }
    async clickVrn(): Promise<void> {
        await this.locators.vrn.click();
    }
    async clickNextButton(): Promise<void> {
        await this.locators.nextButton.click();
    }
}
