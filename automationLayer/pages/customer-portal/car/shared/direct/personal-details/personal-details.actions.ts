import type { Page } from "@playwright/test";
import { PersonalDetailsLocators } from "./personal-details.locators";

/** Direct UI actions for the PersonalDetails page. */
export class PersonalDetails {
    readonly locators: PersonalDetailsLocators;

    constructor(page: Page) {
        this.locators = new PersonalDetailsLocators(page);
    }

    async selectOptionEmploymentStatusDropdown(value: string): Promise<void> {
        await this.locators.employmentStatusDropdown.selectOption(value);
    }
    async selectOptionOccupationDropdown(value: string): Promise<void> {
        await this.locators.occupationDropdown.selectOption(value);
    }
    async fillReactInput(value: string): Promise<void> {
        await this.locators.reactInput.fill(value);
    }
    async clickAutoCompleteOption(): Promise<void> {
        await this.locators.autoCompleteOption.click();
    }
    async selectOptionIndustryDropdown(value: string): Promise<void> {
        await this.locators.industryDropdown.selectOption(value);
    }
    async selectOptionSecondaryOccupationDropdown(value: string): Promise<void> {
        await this.locators.secondaryOccupationDropdown.selectOption(value);
    }
    async selectOptionSecondaryIndustryDropdown(value: string): Promise<void> {
        await this.locators.secondaryIndustryDropdown.selectOption(value);
    }
    async clickSecondoryOccupationRadiobutton(): Promise<void> {
        await this.locators.secondoryOccupationRadiobutton.click();
    }
    async selectOptionMaritalStatusDropdown(value: string): Promise<void> {
        await this.locators.maritalStatusDropdown.selectOption(value);
    }
    async fillEmailAddressTextbox(value: string): Promise<void> {
        await this.locators.emailAddressTextbox.fill(value);
    }
    async fillMobileNumberTextbox(value: string): Promise<void> {
        await this.locators.mobileNumberTextbox.fill(value);
    }
    async clickOwnHomeRadiobutton(): Promise<void> {
        await this.locators.ownHomeRadiobutton.click();
    }
    async clickUkResidentRadiobutton(): Promise<void> {
        await this.locators.ukResidentRadiobutton.click();
    }
    async clickHowLongHaveYouBeenUkResident(): Promise<void> {
        await this.locators.howLongHaveYouBeenUkResident.click();
    }
    async clickEducationType(): Promise<void> {
        await this.locators.educationType.click();
    }
}
