import type { Locator, Page } from "@playwright/test";

export class CarDetailsLocators {
    readonly financialServicesCustomerQuestion: Locator;
    readonly registrationNumberCarQuestion: Locator;
    readonly doYouKnowRegistrationNumberOption: Locator;
    readonly playHowToVideoButton: Locator;
    readonly howToVideoModalTitle: Locator;
    readonly howToVideoIframe: Locator;
    readonly howToVideoOkThanksButton: Locator;
    readonly registrationNumberInput: Locator;
    readonly carMakeInput: Locator;
    readonly carModelInput: Locator;
    readonly carManufactureYear: Locator;
    readonly DateOfPurchaseMonth: Locator;
    readonly DateOfPurchaseYear: Locator;
    readonly carHasNotBeenBoughtCheckbox: Locator;
    readonly transmissionGroup: Locator;
    readonly fuelTypeGroup: Locator;
    readonly carDoors: Locator;
    readonly fullCarModelInput: Locator;
    readonly FindMyCarButton: Locator;
    readonly carNotFoundMessage: Locator;
    readonly allDoneButton: Locator;
    readonly displayedMakeAndModel: Locator;
    readonly registrationEditCarTitle: Locator;
    readonly displayedRegistrationNumber: Locator;
    readonly editRegistrationNumberButton: Locator;
    readonly displayedCarDetails: Locator;
    readonly carDetailsCorrectGroup: Locator;
    readonly modificationsGroup: Locator;
    readonly addRegistrationNumber: Locator;
    readonly cancelRegistrationNumber: Locator;
    readonly registrationNumberValidationMessage: Locator;

    constructor(protected readonly page: Page) {
        this.financialServicesCustomerQuestion = page.locator(
            'label[for^="financialServicesCustomerPolarQuestion"]'
        );
        this.registrationNumberCarQuestion = page.getByLabel("Do you know the registration");
        this.doYouKnowRegistrationNumberOption = page.getByRole("group", {
            name: "Do you know the registration number of the car?",
            exact: true
        });
        this.playHowToVideoButton = page.getByRole("button", { name: "Play video", exact: true });
        this.howToVideoModalTitle = page.getByRole("heading", {
            name: "How to replace your car",
            exact: true
        });
        this.howToVideoIframe = page.locator("iframe.how-to-video");
        this.howToVideoOkThanksButton = page.getByRole("button", {
            name: "Ok, thanks",
            exact: true
        });
        this.registrationNumberInput = page.locator("#registrationNumber");
        this.carMakeInput = page.locator("#vehicle-make");
        this.carModelInput = page.locator("#vehicle-shortened-model");
        this.carManufactureYear = page.locator("#vehicle-manufacture-year");
        this.DateOfPurchaseMonth = page.locator("#purchase-date-month");
        this.DateOfPurchaseYear = page.locator("#purchase-date-year");
        this.carHasNotBeenBoughtCheckbox = page.locator("#notBeenBoughtCheckbox");
        this.transmissionGroup = page.getByRole("group", { name: "Transmission", exact: true });
        this.fuelTypeGroup = page.getByRole("group", { name: "Fuel type", exact: true });
        this.carDoors = page.locator("#vehicle-doors");
        this.fullCarModelInput = page.locator("#vehicle-model");
        this.FindMyCarButton = page.getByRole("button", { name: "Find my car" });
        this.carNotFoundMessage = page
            .locator(".info-button-panel.banner")
            .filter({ hasText: "We can't find your car." });
        this.allDoneButton = page.getByRole("button", { name: "All done", exact: true });
        this.displayedMakeAndModel = page.locator(".display-car-details h2");
        this.registrationEditCarTitle = page.locator(".panel-preview-area h2");
        this.displayedRegistrationNumber = page.locator(".number-plate-preview");
        this.editRegistrationNumberButton = page.getByRole("button", {
            name: "Edit registration number",
            exact: true
        });
        this.displayedCarDetails = page.locator(".car-details .car-detail");
        this.carDetailsCorrectGroup = page
            .locator("fieldset")
            .filter({ has: page.locator('input[name="vehicleDetailsSetCorrectly"]') });
        this.modificationsGroup = page.getByRole("group", {
            name: "Does your car have any modifications, other than for disabilities?",
            exact: true
        });
        this.addRegistrationNumber = page
            .locator(".panel-preview-area .link-edit")
            .getByRole("button", { name: "Add", exact: true });
        this.cancelRegistrationNumber = page
            .locator(".panel-preview-area .link-edit")
            .getByRole("button", { name: "Cancel", exact: true });
        this.registrationNumberValidationMessage = page.locator(".incorrect-vrn-warning");
    }
}
