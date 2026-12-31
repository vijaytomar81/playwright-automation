import type { Page } from "@playwright/test";
import { CarDetailsLocators } from "./car-details.locators";

/** Flat car fields named after the corresponding motor Data Layer fields. */
export interface CarInputData {
    registrationKnown?: string;
    registrationNumber?: string;
    make?: string;
    model?: string;
    fuelType?: string;
    yearOfManufacture?: string;
    doors?: string;
    transmission?: string;
    selectedCar?: string;
    purchaseMonth?: string;
    purchaseYear?: string;
    hasBoughtCar?: string;
    hasModifications?: string;
}

function requireValue(value: string | undefined, fieldName: keyof CarInputData): string {
    if (value === undefined || value.trim() === "") {
        throw new Error(`CarInputData is missing required field '${fieldName}'.`);
    }

    return value;
}

export class CarDetailsWithRegistrationNumber {
    readonly locators: CarDetailsLocators;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
    }

    async setData(data: CarInputData): Promise<void> {
        await this.locators.doYouKnowRegistrationNumberOption
            .getByRole("radio", {
                name: requireValue(data.registrationKnown, "registrationKnown"),
                exact: true
            })
            .check();
        await this.locators.registrationNumberInput.fill(
            requireValue(data.registrationNumber, "registrationNumber")
        );
    }

    async submit(): Promise<void> {
        await this.locators.FindMyCarButton.click();
    }

    async isCarNotFound(): Promise<boolean> {
        return this.locators.carNotFoundMessage.isVisible();
    }
}

export class CarDetailsWithoutRegistrationNumber {
    readonly locators: CarDetailsLocators;
    private readonly page: Page;
    private readonly howToVideo: CarDetailsHowToVideo;

    constructor(page: Page) {
        this.page = page;
        this.locators = new CarDetailsLocators(page);
        this.howToVideo = new CarDetailsHowToVideo(page);
    }

    async setData(data: CarInputData): Promise<void> {
        await this.locators.doYouKnowRegistrationNumberOption
            .getByRole("radio", { name: "No", exact: true })
            .check();

        const make = requireValue(data.make, "make");
        const model = requireValue(data.model, "model");
        const selectedCar = requireValue(data.selectedCar, "selectedCar");

        await this.locators.carMakeInput.fill(make);
        await this.page.getByText(make, { exact: true }).click();
        await this.locators.carModelInput.fill(model);
        await this.page.getByText(model, { exact: true }).click();
        await this.locators.carManufactureYear.selectOption(
            requireValue(data.yearOfManufacture, "yearOfManufacture")
        );
        await this.locators.DateOfPurchaseMonth.fill(
            requireValue(data.purchaseMonth, "purchaseMonth")
        );
        await this.locators.DateOfPurchaseYear.fill(
            requireValue(data.purchaseYear, "purchaseYear")
        );
        if (data.hasBoughtCar !== undefined) {
            const hasBoughtCar = data.hasBoughtCar.toLowerCase();
            if (hasBoughtCar !== "yes" && hasBoughtCar !== "no") {
                throw new Error("CarInputData.hasBoughtCar must be 'Yes' or 'No'.");
            }
            await this.locators.carHasNotBeenBoughtCheckbox.setChecked(hasBoughtCar === "no");
        }
        await this.locators.transmissionGroup
            .getByRole("radio", {
                name: requireValue(data.transmission, "transmission"),
                exact: true
            })
            .check();
        await this.locators.fuelTypeGroup
            .getByRole("radio", { name: requireValue(data.fuelType, "fuelType"), exact: true })
            .check();
        await this.locators.carDoors.selectOption(requireValue(data.doors, "doors"));
        await this.locators.fullCarModelInput.fill(selectedCar);
        await this.page.getByText(selectedCar, { exact: true }).click();
    }

    async submit(): Promise<void> {
        await this.locators.allDoneButton.click();
    }

    async clickPlayHowToVideo(): Promise<void> {
        await this.howToVideo.clickPlayHowToVideo();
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

    async setCarDetailsCorrect(option: string): Promise<void> {
        await this.locators.carDetailsCorrectGroup
            .getByRole("radio", { name: option, exact: true })
            .check();
    }

    async setData(data: CarInputData): Promise<void> {
        await this.locators.modificationsGroup
            .getByRole("radio", {
                name: requireValue(data.hasModifications, "hasModifications"),
                exact: true
            })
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

    async setData(data: CarInputData): Promise<void> {
        await this.carDetailsWithRegistrationNumber.setData(data);
    }

    async submit(): Promise<void> {
        await this.carDetailsWithRegistrationNumber.submit();
    }
}

export class AddRegistrationNumber {
    readonly locators: CarDetailsLocators;

    constructor(page: Page) {
        this.locators = new CarDetailsLocators(page);
    }

    async setData(data: CarInputData): Promise<void> {
        await this.locators.registrationNumberInput.fill(
            requireValue(data.registrationNumber, "registrationNumber")
        );
    }

    async submit(): Promise<void> {
        await this.locators.addRegistrationNumber.click();
    }

    async cancel(): Promise<void> {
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
