import type { Page } from "@playwright/test";
import { ClaimsAndConvictionsLocators } from "./claims-and-convictions.locators";

/** Direct UI actions for the ClaimsAndConvictions page. */
export class ClaimsAndConvictions {
    readonly locators: ClaimsAndConvictionsLocators;

    constructor(page: Page) {
        this.locators = new ClaimsAndConvictionsLocators(page);
    }

    async clickClaimsRadiobutton(): Promise<void> {
        await this.locators.claimsRadiobutton.click();
    }
    async clickHowManyClaimsYouHad2(): Promise<void> {
        await this.locators.howManyClaimsYouHad2.click();
    }
    async clickHowManyClaimsYouHad3(): Promise<void> {
        await this.locators.howManyClaimsYouHad3.click();
    }
    async fillClaim1DateMonth(value: string): Promise<void> {
        await this.locators.claim1DateMonth.fill(value);
    }
    async fillClaim1DateYear(value: string): Promise<void> {
        await this.locators.claim1DateYear.fill(value);
    }
    async clickClaim1WhatHappened(): Promise<void> {
        await this.locators.claim1WhatHappened.click();
    }
    async fillClaim2DateMonth(value: string): Promise<void> {
        await this.locators.claim2DateMonth.fill(value);
    }
    async fillClaim2DateYear(value: string): Promise<void> {
        await this.locators.claim2DateYear.fill(value);
    }
    async clickClaim2WhatHappened(): Promise<void> {
        await this.locators.claim2WhatHappened.click();
    }
    async fillClaim3DateMonth(value: string): Promise<void> {
        await this.locators.claim3DateMonth.fill(value);
    }
    async fillClaim3DateYear(value: string): Promise<void> {
        await this.locators.claim3DateYear.fill(value);
    }
    async clickClaim3WhatHappened(): Promise<void> {
        await this.locators.claim3WhatHappened.click();
    }
    async clickUnspentConvictionsRadiobutton(): Promise<void> {
        await this.locators.unspentConvictionsRadiobutton.click();
    }
}
