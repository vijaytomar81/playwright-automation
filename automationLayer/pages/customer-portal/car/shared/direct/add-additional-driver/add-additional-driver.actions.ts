import type { Page } from "@playwright/test";
import { AddAdditionalDriverLocators } from "./add-additional-driver.locators";

/** Direct UI actions for the AddAdditionalDriver page. */
export class AddAdditionalDriver {
    readonly locators: AddAdditionalDriverLocators;

    constructor(page: Page) {
        this.locators = new AddAdditionalDriverLocators(page);
    }

    async clickAddAdditionalDriverCheckbox(): Promise<void> {
        await this.locators.addAdditionalDriverCheckbox.click();
    }
}
