import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the CarUsage page. */
export class CarUsageLocators {
    readonly mainDriverDropdown: Locator;
    readonly registeredKeeperDropdown: Locator;
    readonly legalOwnerRadiobutton: Locator;
    readonly mileageDropdown: Locator;
    readonly isYourCarKeptAtHomeAddress: Locator;
    readonly whereCarIsKeptOvernight: Locator;
    readonly vehicleKeptOverNightInputBox: Locator;
    readonly carsInHouseHold: Locator;
    readonly carUsageType: Locator;

    constructor(protected readonly page: Page) {
        this.mainDriverDropdown = page.locator("#mainDriver");
        this.registeredKeeperDropdown = page.locator("#registeredKeeper");
        this.legalOwnerRadiobutton = page.locator("#registeredKeeper").nth(1);
        this.mileageDropdown = page.locator("#mileage");
        this.isYourCarKeptAtHomeAddress = page
            .locator('input[name="overnightLocationIsHome"]')
            .locator("..");
        this.whereCarIsKeptOvernight = page.getByText(/where is .* kept overnight/i);
        this.vehicleKeptOverNightInputBox = page.getByRole("textbox", {
            name: "Where is this car kept?"
        });
        this.carsInHouseHold = page.getByText("How many cars do you have in");
        this.carUsageType = page.getByText(/where is .* kept overnight/i);
    }
}
