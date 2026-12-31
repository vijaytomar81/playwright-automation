import type { Page } from "@playwright/test";
import { CarDetailsLocators } from "./car-details.locators";

export class CarDetailsWithRegistrationNumber {
    readonly locators: CarDetailsLocators;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
    }

    async doYouKnowRegistrationNumber(option: string): Promise<void> {
        await this.locators.doYouKnowRegistrationNumberOption
            .getByRole("radio", { name: option, exact: true })
            .check();
    }

    async clickRegistrationNumberCarQuestion(): Promise<void> {
        await this.locators.registrationNumberCarQuestion.click();
    }

    async fillRegistrationNumber(value: string): Promise<void> {
        await this.locators.registrationNumberInput.fill(value);
    }

    async clickFindMyCarButton(): Promise<void> {
        await this.locators.FindMyCarButton.click();
    }

    async isCarNotFound(): Promise<boolean> {
        return this.locators.carNotFoundMessage.isVisible();
    }
}

export class CarDetailsWithoutRegistrationNumber {
    readonly locators: CarDetailsLocators;

    private readonly howToVideo: CarDetailsHowToVideo;

    constructor(private readonly page: Page) {
        this.locators = new CarDetailsLocators(page);
        this.howToVideo = new CarDetailsHowToVideo(page);
    }

    async doYouKnowRegistrationNumber(option: string): Promise<void> {
        await this.locators.doYouKnowRegistrationNumberOption
            .getByRole("radio", { name: option, exact: true })
            .check();
    }

    async clickPlayHowToVideo(): Promise<void> {
        await this.howToVideo.clickPlayHowToVideo();
    }

    async fillCarMakeInput(value: string): Promise<void> {
        await this.locators.carMakeInput.fill(value);
    }

    async selectCarMakeOption(value: string): Promise<void> {
        await this.page.getByText(value, { exact: true }).click();
    }

    async fillCarModelInput(value: string): Promise<void> {
        await this.locators.carModelInput.fill(value);
    }

    async selectCarModelOption(value: string): Promise<void> {
        await this.page.getByText(value, { exact: true }).click();
    }

    async selectManufactureYear(value: string): Promise<void> {
        await this.locators.carManufactureYear.selectOption(value);
    }

    async fillPurchaseMonth(value: string): Promise<void> {
        await this.locators.DateOfPurchaseMonth.fill(value);
    }

    async fillPurchaseYear(value: string): Promise<void> {
        await this.locators.DateOfPurchaseYear.fill(value);
    }

    async carHasNotBeenBought(): Promise<void> {
        await this.locators.carHasNotBeenBoughtCheckbox.check();
    }

    async selectTransmission(option: string): Promise<void> {
        await this.locators.transmissionGroup
            .getByRole("radio", { name: option, exact: true })
            .check();
    }

    async selectFuelType(option: string): Promise<void> {
        await this.locators.fuelTypeGroup.getByRole("radio", { name: option, exact: true }).check();
    }

    async selectNumberOfDoors(value: string): Promise<void> {
        await this.locators.carDoors.selectOption(value);
    }

    async fillFullCarModelInput(value: string): Promise<void> {
        await this.locators.fullCarModelInput.fill(value);
    }

    async selectFullCarModelOption(value: string): Promise<void> {
        await this.page.getByText(value, { exact: true }).click();
    }

    async clickAllDone(): Promise<void> {
        await this.locators.allDoneButton.click();
    }

    async clickFinancialServicesCustomerQuestion(): Promise<void> {
        await this.locators.financialServicesCustomerQuestion.click();
    }
}

export class CarDetailsConfirmation {
    readonly locators: CarDetailsLocators;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
    }

    async selectCarDetailsCorrect(option: string): Promise<void> {
        await this.locators.carDetailsCorrectGroup
            .getByRole("radio", { name: option, exact: true })
            .check();
    }

    async selectModifications(option: string): Promise<void> {
        await this.locators.modificationsGroup
            .getByRole("radio", { name: option, exact: true })
            .check();
    }
}

export class CaptureCarDetails {
    readonly locators: CarDetailsLocators;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
    }

    async getDisplayedMakeAndModel(): Promise<string> {
        return (await this.locators.displayedMakeAndModel.innerText()).trim();
    }

    async getDisplayedRegistrationNumber(): Promise<string> {
        return (await this.locators.displayedRegistrationNumber.innerText()).trim();
    }

    async getDisplayedCarDetails(): Promise<string[]> {
        return (await this.locators.displayedCarDetails.allTextContents()).map((value) =>
            value.trim()
        );
    }
}

export class EditRegistrationNumber {
    readonly locators: CarDetailsLocators;
    private readonly carDetailsWithRegistrationNumber: CarDetailsWithRegistrationNumber;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
        this.carDetailsWithRegistrationNumber = new CarDetailsWithRegistrationNumber(page);
    }

    async clickEditRegistrationNumber(): Promise<void> {
        await this.locators.editRegistrationNumberButton.click();
    }

    async doYouKnowRegistrationNumber(option: string): Promise<void> {
        await this.carDetailsWithRegistrationNumber.doYouKnowRegistrationNumber(option);
    }

    async fillRegistrationNumber(value: string): Promise<void> {
        await this.carDetailsWithRegistrationNumber.fillRegistrationNumber(value);
    }

    async clickFindMyCarButton(): Promise<void> {
        await this.carDetailsWithRegistrationNumber.clickFindMyCarButton();
    }
}

export class AddRegistrationNumber {
    readonly locators: CarDetailsLocators;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
    }

    async fillRegistrationNumber(value: string): Promise<void> {
        await this.locators.registrationNumberInput.fill(value);
    }

    async clickAddRegistrationNumber(): Promise<void> {
        await this.locators.addRegistrationNumber.click();
    }

    async clickCancelRegistrationNumber(): Promise<void> {
        await this.locators.cancelRegistrationNumber.click();
    }

    async getCarTitle(): Promise<string> {
        return (await this.locators.registrationEditCarTitle.innerText()).trim();
    }

    async getRegistrationNumberValidationMessage(): Promise<string> {
        return (await this.locators.registrationNumberValidationMessage.innerText()).trim();
    }
}

export class CarDetailsHowToVideo {
    readonly locators: CarDetailsLocators;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
    }

    async clickPlayHowToVideo(): Promise<void> {
        await this.locators.playHowToVideoButton.click();
    }

    async clickOkThanks(): Promise<void> {
        await this.locators.howToVideoOkThanksButton.click();
    }
}
