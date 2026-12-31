import type { Page } from "@playwright/test";
import {
    DrivingLicenceDetailsLocators,
    SelfDeclaredLicenceLocators
} from "./driving-licence-details.locators";

export class DrivingLicenceDetails {
    readonly locators: DrivingLicenceDetailsLocators;

    constructor(page: Page) {
        this.locators = new DrivingLicenceDetailsLocators(page);
    }

    async selectOptionTitleDropdown(value: string): Promise<void> {
        await this.locators.titleDropdown.selectOption(value);
    }
    async fillFirstNameTextbox(value: string): Promise<void> {
        await this.locators.firstNameTextbox.fill(value);
    }
    async fillLastNameTextbox(value: string): Promise<void> {
        await this.locators.lastNameTextbox.fill(value);
    }
    async fillDateOfBirthDayTextbox(value: string): Promise<void> {
        await this.locators.dateOfBirthDayTextbox.fill(value);
    }
    async fillDateOfBirthMonthTextbox(value: string): Promise<void> {
        await this.locators.dateOfBirthMonthTextbox.fill(value);
    }
    async fillDateOfBirthYearTextbox(value: string): Promise<void> {
        await this.locators.dateOfBirthYearTextbox.fill(value);
    }
    async clickDrivingLicenceNumberFirstPart(): Promise<void> {
        await this.locators.drivingLicenceNumberFirstPart.click();
    }
    async clickDrivingLicenceNumberSecondPart(): Promise<void> {
        await this.locators.drivingLicenceNumberSecondPart.click();
    }
    async fillAddressHouseNumber(value: string): Promise<void> {
        await this.locators.addressHouseNumber.fill(value);
    }
    async fillPostcodeTextbox(value: string): Promise<void> {
        await this.locators.postcodeTextbox.fill(value);
    }
    async clickFindAddressButton(): Promise<void> {
        await this.locators.findAddressButton.click();
    }
    async selectOptionSelectAddressDropdown(value: string): Promise<void> {
        await this.locators.selectAddressDropdown.selectOption(value);
    }
    async clickDrivingLicenceType(): Promise<void> {
        await this.locators.drivingLicenceType.click();
    }
    async clickLicenseDuration(): Promise<void> {
        await this.locators.licenseDuration.click();
    }
    async fillMotoringConvictions1Month(value: string): Promise<void> {
        await this.locators.motoringConvictions1Month.fill(value);
    }
    async fillMotoringConvictions1Year(value: string): Promise<void> {
        await this.locators.motoringConvictions1Year.fill(value);
    }
    async fillMotoringConvictions1SelectCode(value: string): Promise<void> {
        await this.locators.motoringConvictions1SelectCode.fill(value);
    }
    async fillMotoringConvictions1FillCode(value: string): Promise<void> {
        await this.locators.motoringConvictions1FillCode.fill(value);
    }
    async clickMotoringConvictions1DisqualificationYes(): Promise<void> {
        await this.locators.motoringConvictions1DisqualificationYes.click();
    }
    async clickMotoringConvictions1DisqualificationNo(): Promise<void> {
        await this.locators.motoringConvictions1DisqualificationNo.click();
    }
    async clickMotoringConvictions1BanLength(): Promise<void> {
        await this.locators.motoringConvictions1BanLength.click();
    }
    async clickAddAnotherConviction(): Promise<void> {
        await this.locators.addAnotherConviction.click();
    }
    async fillMotoringConvictions2Month(value: string): Promise<void> {
        await this.locators.motoringConvictions2Month.fill(value);
    }
    async fillMotoringConvictions2Year(value: string): Promise<void> {
        await this.locators.motoringConvictions2Year.fill(value);
    }
    async fillMotoringConvictions2SelectCode(value: string): Promise<void> {
        await this.locators.motoringConvictions2SelectCode.fill(value);
    }
    async fillMotoringConvictions2FillCode(value: string): Promise<void> {
        await this.locators.motoringConvictions2FillCode.fill(value);
    }
    async clickMotoringConvictions2DisqualificationYes(): Promise<void> {
        await this.locators.motoringConvictions2DisqualificationYes.click();
    }
    async clickMotoringConvictions2DisqualificationNo(): Promise<void> {
        await this.locators.motoringConvictions2DisqualificationNo.click();
    }
    async clickMotoringConvictions2BanLength(): Promise<void> {
        await this.locators.motoringConvictions2BanLength.click();
    }
    async fillMotoringConvictions3Month(value: string): Promise<void> {
        await this.locators.motoringConvictions3Month.fill(value);
    }
    async fillMotoringConvictions3Year(value: string): Promise<void> {
        await this.locators.motoringConvictions3Year.fill(value);
    }
    async fillMotoringConvictions3SelectCode(value: string): Promise<void> {
        await this.locators.motoringConvictions3SelectCode.fill(value);
    }
    async fillMotoringConvictions3FillCode(value: string): Promise<void> {
        await this.locators.motoringConvictions3FillCode.fill(value);
    }
    async clickMotoringConvictions3DisqualificationYes(): Promise<void> {
        await this.locators.motoringConvictions3DisqualificationYes.click();
    }
    async clickMotoringConvictions3DisqualificationNo(): Promise<void> {
        await this.locators.motoringConvictions3DisqualificationNo.click();
    }
    async clickMotoringConvictions3BanLength(): Promise<void> {
        await this.locators.motoringConvictions3BanLength.click();
    }
    async clickMotoringConvictionsQuestion(): Promise<void> {
        await this.locators.motoringConvictionsQuestion.click();
    }
    async clickNoButton(): Promise<void> {
        await this.locators.noButton.click();
    }
}

export class SelfDeclaredLicence {
    readonly locators: SelfDeclaredLicenceLocators;

    constructor(page: Page) {
        this.locators = new SelfDeclaredLicenceLocators(page);
    }

    async clickDrivingLicenceType(): Promise<void> {
        await this.locators.drivingLicenceType.click();
    }
    async clickLicenseDuration(): Promise<void> {
        await this.locators.licenseDuration.click();
    }
    async clickMotoringConvictionsQuestion(): Promise<void> {
        await this.locators.motoringConvictionsQuestion.click();
    }
    async fillMotoringConvictions1Month(value: string): Promise<void> {
        await this.locators.motoringConvictions1Month.fill(value);
    }
    async fillMotoringConvictions1Year(value: string): Promise<void> {
        await this.locators.motoringConvictions1Year.fill(value);
    }
    async fillMotoringConvictions1SelectCode(value: string): Promise<void> {
        await this.locators.motoringConvictions1SelectCode.fill(value);
    }
    async fillMotoringConvictions1FillCode(value: string): Promise<void> {
        await this.locators.motoringConvictions1FillCode.fill(value);
    }
    async clickMotoringConvictions1DisqualificationYes(): Promise<void> {
        await this.locators.motoringConvictions1DisqualificationYes.click();
    }
    async clickMotoringConvictions1DisqualificationNo(): Promise<void> {
        await this.locators.motoringConvictions1DisqualificationNo.click();
    }
    async clickMotoringConvictions1BanLength(): Promise<void> {
        await this.locators.motoringConvictions1BanLength.click();
    }
    async clickAddAnotherConviction(): Promise<void> {
        await this.locators.addAnotherConviction.click();
    }
    async fillMotoringConvictions2Month(value: string): Promise<void> {
        await this.locators.motoringConvictions2Month.fill(value);
    }
    async fillMotoringConvictions2Year(value: string): Promise<void> {
        await this.locators.motoringConvictions2Year.fill(value);
    }
    async fillMotoringConvictions2SelectCode(value: string): Promise<void> {
        await this.locators.motoringConvictions2SelectCode.fill(value);
    }
    async clickMotoringConvictions2DisqualificationYes(): Promise<void> {
        await this.locators.motoringConvictions2DisqualificationYes.click();
    }
    async clickMotoringConvictions2DisqualificationNo(): Promise<void> {
        await this.locators.motoringConvictions2DisqualificationNo.click();
    }
    async clickMotoringConvictions2BanLength(): Promise<void> {
        await this.locators.motoringConvictions2BanLength.click();
    }
    async fillMotoringConvictions3Month(value: string): Promise<void> {
        await this.locators.motoringConvictions3Month.fill(value);
    }
    async fillMotoringConvictions3Year(value: string): Promise<void> {
        await this.locators.motoringConvictions3Year.fill(value);
    }
    async fillMotoringConvictions3SelectCode(value: string): Promise<void> {
        await this.locators.motoringConvictions3SelectCode.fill(value);
    }
    async clickMotoringConvictions3DisqualificationYes(): Promise<void> {
        await this.locators.motoringConvictions3DisqualificationYes.click();
    }
    async clickMotoringConvictions3DisqualificationNo(): Promise<void> {
        await this.locators.motoringConvictions3DisqualificationNo.click();
    }
    async clickMotoringConvictions3BanLength(): Promise<void> {
        await this.locators.motoringConvictions3BanLength.click();
    }
}
