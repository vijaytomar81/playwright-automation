import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the ClaimsAndConvictions page. */
export class ClaimsAndConvictionsLocators {
    readonly claimsRadiobutton: Locator;
    readonly howManyClaimsYouHad2: Locator;
    readonly howManyClaimsYouHad3: Locator;
    readonly claim1DateMonth: Locator;
    readonly claim1DateYear: Locator;
    readonly claim1WhatHappened: Locator;
    readonly claim2DateMonth: Locator;
    readonly claim2DateYear: Locator;
    readonly claim2WhatHappened: Locator;
    readonly claim3DateMonth: Locator;
    readonly claim3DateYear: Locator;
    readonly claim3WhatHappened: Locator;
    readonly unspentConvictionsRadiobutton: Locator;

    constructor(protected readonly page: Page) {
        this.claimsRadiobutton = page.getByLabel("Have you had any claims or");
        this.howManyClaimsYouHad2 = page.locator('label[for="numberOfClaims2"]');
        this.howManyClaimsYouHad3 = page.locator('label[for="numberOfClaims3"]');
        this.claim1DateMonth = page.locator("#claim_1_date-month");
        this.claim1DateYear = page.locator("#claim_1_date-year");
        this.claim1WhatHappened = page.locator("#claim_1_description");
        this.claim2DateMonth = page.locator("#claim_2_date-month");
        this.claim2DateYear = page.locator("#claim_2_date-year");
        this.claim2WhatHappened = page.locator("#claim_2_description");
        this.claim3DateMonth = page.locator("#claim_3_date-month");
        this.claim3DateYear = page.locator("#claim_3_date-year");
        this.claim3WhatHappened = page.locator("#claim_3_description");
        this.unspentConvictionsRadiobutton = page.locator("#unspentCriminalConvictionsQuestion");
    }
}
