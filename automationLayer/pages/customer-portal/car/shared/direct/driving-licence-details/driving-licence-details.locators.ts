import type { Locator, Page } from "@playwright/test";

export class DrivingLicenceDetailsLocators {
    readonly titleDropdown: Locator;
    readonly firstNameTextbox: Locator;
    readonly lastNameTextbox: Locator;
    readonly dateOfBirthDayTextbox: Locator;
    readonly dateOfBirthMonthTextbox: Locator;
    readonly dateOfBirthYearTextbox: Locator;
    readonly drivingLicenceNumberFirstPart: Locator;
    readonly drivingLicenceNumberSecondPart: Locator;
    readonly addressHouseNumber: Locator;
    readonly postcodeTextbox: Locator;
    readonly findAddressButton: Locator;
    readonly selectAddressDropdown: Locator;
    readonly drivingLicenceType: Locator;
    readonly licenseDuration: Locator;
    readonly motoringConvictions1Month: Locator;
    readonly motoringConvictions1Year: Locator;
    readonly motoringConvictions1SelectCode: Locator;
    readonly motoringConvictions1FillCode: Locator;
    readonly motoringConvictions1DisqualificationYes: Locator;
    readonly motoringConvictions1DisqualificationNo: Locator;
    readonly motoringConvictions1BanLength: Locator;
    readonly addAnotherConviction: Locator;
    readonly motoringConvictions2Month: Locator;
    readonly motoringConvictions2Year: Locator;
    readonly motoringConvictions2SelectCode: Locator;
    readonly motoringConvictions2FillCode: Locator;
    readonly motoringConvictions2DisqualificationYes: Locator;
    readonly motoringConvictions2DisqualificationNo: Locator;
    readonly motoringConvictions2BanLength: Locator;
    readonly motoringConvictions3Month: Locator;
    readonly motoringConvictions3Year: Locator;
    readonly motoringConvictions3SelectCode: Locator;
    readonly motoringConvictions3FillCode: Locator;
    readonly motoringConvictions3DisqualificationYes: Locator;
    readonly motoringConvictions3DisqualificationNo: Locator;
    readonly motoringConvictions3BanLength: Locator;
    readonly motoringConvictionsQuestion: Locator;
    readonly noButton: Locator;

    constructor(protected readonly page: Page) {
        this.titleDropdown = page.locator("#titleQuestion");
        this.firstNameTextbox = page.locator("#firstName");
        this.lastNameTextbox = page.locator("#lastName");
        this.dateOfBirthDayTextbox = page.locator("#dateOfBirth-day");
        this.dateOfBirthMonthTextbox = page.locator("#dateOfBirth-month");
        this.dateOfBirthYearTextbox = page.locator("#dateOfBirth-year");
        this.drivingLicenceNumberFirstPart = page.locator(
            "#partialDrivingLicenceNumberQuestionmonthPart"
        );
        this.drivingLicenceNumberSecondPart = page.locator(
            "#partialDrivingLicenceNumberQuestionrandomPart"
        );
        this.addressHouseNumber = page.locator(
            "#addressLookupWidget-addressLookupQuestionInput-building"
        );
        this.postcodeTextbox = page.locator(
            "#addressLookupWidget-addressLookupQuestionInput-postcode"
        );
        this.findAddressButton = page.locator("#find-address");
        this.selectAddressDropdown = page.locator("#addressLookupQuestionInput").nth(1);
        this.drivingLicenceType = page.locator(
            'div[role="group"][aria-label="What type of driving licence do you have?"]'
        );
        this.licenseDuration = page.getByLabel("How long have you held your");
        this.motoringConvictionsQuestion = page.locator("#hasConvictionsQuestion");
        this.motoringConvictions1Month = page.locator("#conviction_1_date-month");
        this.motoringConvictions1Year = page.locator("#conviction_1_date-year");
        this.motoringConvictions1SelectCode = page.locator(".autocomplete__control");
        this.motoringConvictions1FillCode = page.locator('[id^="react-select-"][id$="-input"]');
        this.motoringConvictions1DisqualificationYes = page.locator(
            'label[for="Conviction0ResultedToABantrue"]'
        );
        this.motoringConvictions1DisqualificationNo = page.locator(
            'label[for="Conviction0ResultedToABanfalse"]'
        );
        this.motoringConvictions1BanLength = page.locator("#Conviction0BanLength");
        this.addAnotherConviction = page.locator("#addAnotherConvictionButton");
        this.motoringConvictions2Month = page.locator("#conviction_2_date-month");
        this.motoringConvictions2Year = page.locator("#conviction_2_date-year");
        this.motoringConvictions2SelectCode = page.locator("#conviction_2_description");
        this.motoringConvictions2FillCode = page
            .locator('[id^="react-select-"][id$="-input"]')
            .nth(1);
        this.motoringConvictions2DisqualificationYes = page.locator(
            'label[for="Conviction1ResultedToABantrue"]'
        );
        this.motoringConvictions2DisqualificationNo = page.locator(
            'label[for="Conviction1ResultedToABanfalse"]'
        );
        this.motoringConvictions2BanLength = page.locator("#Conviction2BanLength");
        this.motoringConvictions3Month = page.locator("#conviction_3_date-month");
        this.motoringConvictions3Year = page.locator("#conviction_3_date-year");
        this.motoringConvictions3SelectCode = page.locator("#conviction_3_description");
        this.motoringConvictions3FillCode = page
            .locator('[id^="react-select-"][id$="-input"]')
            .nth(2);
        this.motoringConvictions3DisqualificationYes = page.locator(
            'label[for="Conviction2ResultedToABantrue"]'
        );
        this.motoringConvictions3DisqualificationNo = page.locator(
            'label[for="Conviction2ResultedToABanfalse"]'
        );
        this.motoringConvictions3BanLength = page.locator("#Conviction3BanLength");
        this.noButton = page.getByRole("button", { name: "No" });
    }
}

export class SelfDeclaredLicenceLocators {
    readonly drivingLicenceType: Locator;
    readonly licenseDuration: Locator;
    readonly motoringConvictionsQuestion: Locator;
    readonly motoringConvictions1Month: Locator;
    readonly motoringConvictions1Year: Locator;
    readonly motoringConvictions1SelectCode: Locator;
    readonly motoringConvictions1FillCode: Locator;
    readonly motoringConvictions1DisqualificationYes: Locator;
    readonly motoringConvictions1DisqualificationNo: Locator;
    readonly motoringConvictions1BanLength: Locator;
    readonly addAnotherConviction: Locator;
    readonly motoringConvictions2Month: Locator;
    readonly motoringConvictions2Year: Locator;
    readonly motoringConvictions2SelectCode: Locator;
    readonly motoringConvictions2DisqualificationYes: Locator;
    readonly motoringConvictions2DisqualificationNo: Locator;
    readonly motoringConvictions2BanLength: Locator;
    readonly motoringConvictions3Month: Locator;
    readonly motoringConvictions3Year: Locator;
    readonly motoringConvictions3SelectCode: Locator;
    readonly motoringConvictions3DisqualificationYes: Locator;
    readonly motoringConvictions3DisqualificationNo: Locator;
    readonly motoringConvictions3BanLength: Locator;

    constructor(protected readonly page: Page) {
        this.drivingLicenceType = page.locator(
            'div[role="group"][aria-label="What type of driving licence do you have?"]'
        );
        this.licenseDuration = page.getByLabel("How long have you held your");
        this.motoringConvictionsQuestion = page.locator("#hasConvictionsQuestion");
        this.motoringConvictions1Month = page.locator("#conviction_1_date-month");
        this.motoringConvictions1Year = page.locator("#conviction_1_date-year");
        this.motoringConvictions1SelectCode = page.locator(
            ".autocomplete__control.css-13cymwt-control > .autocomplete__indicators"
        );
        this.motoringConvictions1FillCode = page.locator('[id^="react-select-"][id$="-input"]');
        this.motoringConvictions1DisqualificationYes = page.locator(
            'label[for="Conviction0ResultedToABantrue"]'
        );
        this.motoringConvictions1DisqualificationNo = page.locator(
            'label[for="Conviction0ResultedToABanfalse"]'
        );
        this.motoringConvictions1BanLength = page.locator("#Conviction1BanLength");
        this.addAnotherConviction = page.locator("#addAnotherConvictionButton");
        this.motoringConvictions2Month = page.locator("#conviction_2_date-month");
        this.motoringConvictions2Year = page.locator("#conviction_2_date-year");
        this.motoringConvictions2SelectCode = page.locator("#conviction_2_description");
        this.motoringConvictions2DisqualificationYes = page.locator(
            'label[for="Conviction1ResultedToABantrue"]'
        );
        this.motoringConvictions2DisqualificationNo = page.locator(
            'label[for="Conviction1ResultedToABanfalse"]'
        );
        this.motoringConvictions2BanLength = page.locator("#Conviction2BanLength");
        this.motoringConvictions3Month = page.locator("#conviction_3_date-month");
        this.motoringConvictions3Year = page.locator("#conviction_3_date-year");
        this.motoringConvictions3SelectCode = page.locator("#conviction_3_description");
        this.motoringConvictions3DisqualificationYes = page.locator(
            'label[for="Conviction2ResultedToABantrue"]'
        );
        this.motoringConvictions3DisqualificationNo = page.locator(
            'label[for="Conviction2ResultedToABanfalse"]'
        );
        this.motoringConvictions3BanLength = page.locator("#Conviction3BanLength");
    }
}
