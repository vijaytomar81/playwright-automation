import type { Page } from "@playwright/test";
import { NoClaimDiscountLocators } from "./no-claim-discount.locators";

/** Direct UI actions for the NCDDetails page. */
export class NoClaimDiscount {
    readonly locators: NoClaimDiscountLocators;

    constructor(page: Page) {
        this.locators = new NoClaimDiscountLocators(page);
    }

    async selectOptionNcdYearsQuestionDropdown(value: string): Promise<void> {
        await this.locators.ncdYearsQuestionDropdown.selectOption(value);
    }
    async clickProtectNCD(): Promise<void> {
        await this.locators.protectNCD.click();
    }
}
