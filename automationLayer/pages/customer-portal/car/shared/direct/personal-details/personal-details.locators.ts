import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the PersonalDetails page. */
export class PersonalDetailsLocators {
    readonly employmentStatusDropdown: Locator;
    readonly occupationDropdown: Locator;
    readonly reactInput: Locator;
    readonly autoCompleteOption: Locator;
    readonly industryDropdown: Locator;
    readonly secondaryOccupationDropdown: Locator;
    readonly secondaryIndustryDropdown: Locator;
    readonly secondoryOccupationRadiobutton: Locator;
    readonly maritalStatusDropdown: Locator;
    readonly emailAddressTextbox: Locator;
    readonly mobileNumberTextbox: Locator;
    readonly ownHomeRadiobutton: Locator;
    readonly ukResidentRadiobutton: Locator;
    readonly howLongHaveYouBeenUkResident: Locator;
    readonly educationType: Locator;

    constructor(protected readonly page: Page) {
        this.employmentStatusDropdown = page.locator("#employmentStatus");
        this.occupationDropdown = page.locator(".autocomplete__indicators");
        this.reactInput = page.locator('[id^="react-select-"][id$="-input"]');
        this.autoCompleteOption = page.locator(".autocomplete__option");
        this.industryDropdown = page
            .getByLabel("Which industry do you work in?")
            .locator("div")
            .filter({ hasText: "Please type or select..." })
            .nth(1);
        this.secondoryOccupationRadiobutton = page.getByLabel("Do you have a secondary");
        this.secondaryOccupationDropdown = page.locator("#secondaryOccupation");
        this.secondaryIndustryDropdown = page.locator("#secondWorkIndustry");
        this.maritalStatusDropdown = page.locator("#maritalStatus");
        this.emailAddressTextbox = page.locator("#email");
        this.mobileNumberTextbox = page.locator("#phoneNumber");
        this.ownHomeRadiobutton = page.getByLabel("Do you own your own home?");
        this.ukResidentRadiobutton = page.getByLabel("Have you been a UK resident");
        this.howLongHaveYouBeenUkResident = page.locator(
            'div[role="group"][aria-label="How many years have you been a UK resident?"]'
        );
        this.educationType = page.getByLabel("Please choose the type of");
    }
}
