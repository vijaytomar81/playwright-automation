import type { Page } from "@playwright/test";
import { CarUsageLocators } from "./car-usage.locators";

/** Direct UI actions for the CarUsage page. */
export class CarUsage {
    readonly locators: CarUsageLocators;

    constructor(page: Page) {
        this.locators = new CarUsageLocators(page);
    }

    async selectOptionMainDriverDropdown(value: string): Promise<void> {
        await this.locators.mainDriverDropdown.selectOption(value);
    }
    async selectOptionRegisteredKeeperDropdown(value: string): Promise<void> {
        await this.locators.registeredKeeperDropdown.selectOption(value);
    }
    async clickLegalOwnerRadiobutton(): Promise<void> {
        await this.locators.legalOwnerRadiobutton.click();
    }
    async selectOptionMileageDropdown(value: string): Promise<void> {
        await this.locators.mileageDropdown.selectOption(value);
    }
    async clickIsYourCarKeptAtHomeAddress(): Promise<void> {
        await this.locators.isYourCarKeptAtHomeAddress.click();
    }
    async clickWhereCarIsKeptOvernight(): Promise<void> {
        await this.locators.whereCarIsKeptOvernight.click();
    }
    async clickVehicleKeptOverNightInputBox(): Promise<void> {
        await this.locators.vehicleKeptOverNightInputBox.click();
    }
    async clickCarsInHouseHold(): Promise<void> {
        await this.locators.carsInHouseHold.click();
    }
    async clickCarUsageType(): Promise<void> {
        await this.locators.carUsageType.click();
    }
}
