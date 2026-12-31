import type { Locator, Page } from "@playwright/test";

/** Native Playwright locators for the DashboardLanding page. */
export class DashboardLocators {
    readonly policySummaryTile: Locator;
    readonly yourCarMakeChangesTile: Locator;
    readonly paymentTile: Locator;
    readonly documentsTile: Locator;
    readonly makeAClaimTile: Locator;
    readonly myQuotesTile: Locator;
    readonly accountDetailsTile: Locator;
    readonly helpTile: Locator;
    readonly cancelPolicyTile: Locator;
    readonly marketingPreferencesTile: Locator;
    readonly logoutButton: Locator;
    readonly annualCover: Locator;
    readonly driveawayCover: Locator;
    readonly backButton: Locator;

    constructor(protected readonly page: Page) {
        this.policySummaryTile = page.getByRole("link", { name: "Policy summary icon Your car" });
        this.yourCarMakeChangesTile = page.getByRole("link", { name: "Car icon Your car, make" });
        this.paymentTile = page.getByRole("link", { name: "Payment icon Payment" });
        this.documentsTile = page.getByRole("link", { name: "Documents icon Documents" });
        this.makeAClaimTile = page.getByRole("link", { name: "Make a claim icon Make a claim" });
        this.myQuotesTile = page.getByRole("link", { name: "Products icon View/edit my" });
        this.accountDetailsTile = page.getByRole("link", { name: "Account details icon Account" });
        this.helpTile = page.getByRole("link", { name: "Help icon Help" });
        this.cancelPolicyTile = page.getByRole("link", { name: "Cancel policy Cancel policy " });
        this.marketingPreferencesTile = page.getByRole("link", { name: "Marketing preferences" });
        this.logoutButton = page.getByRole("link", { name: "Log out" });
        this.annualCover = page.getByText("Annual cover");
        this.driveawayCover = page.getByText("-Day Drive Away cover");
        this.backButton = page.getByRole("button", { name: "Back" }).first();
    }
}
