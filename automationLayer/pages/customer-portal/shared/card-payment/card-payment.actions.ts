import type { Page } from "@playwright/test";
import { CardPaymentLocators } from "./card-payment.locators";

/** Direct UI actions for the Payment page. */
export class CardPayment {
    readonly locators: CardPaymentLocators;

    constructor(page: Page) {
        this.locators = new CardPaymentLocators(page);
    }

    async clickConsentCardDetailsBeingStored(): Promise<void> {
        await this.locators.consentCardDetailsBeingStored.click();
    }
    async clickCardRegisteredAtSameAddress(): Promise<void> {
        await this.locators.cardRegisteredAtSameAddress.click();
    }
    async clickContinueToCardPayment(): Promise<void> {
        await this.locators.continueToCardPayment.click();
    }
    async clickAgentPortalConsentCardDetailsBeingStored(): Promise<void> {
        await this.locators.agentPortalConsentCardDetailsBeingStored.click();
    }
    async clickAgentPortalCardRegisteredAtSameAddress(): Promise<void> {
        await this.locators.agentPortalCardRegisteredAtSameAddress.click();
    }
    async clickCardNumberAgentPortal(): Promise<void> {
        await this.locators.cardNumberAgentPortal.click();
    }
    async clickExpiryMonthAndYearForAgentPortal(): Promise<void> {
        await this.locators.expiryMonthAndYearForAgentPortal.click();
    }
    async clickCscForAgentPortal(): Promise<void> {
        await this.locators.cscForAgentPortal.click();
    }
    async clickSubmitButtonForAgentPortal(): Promise<void> {
        await this.locators.submitButtonForAgentPortal.click();
    }
    async clickCardHolderName(): Promise<void> {
        await this.locators.cardHolderName.click();
    }
    async fillCardNumber(value: string): Promise<void> {
        await this.locators.cardNumber.fill(value);
    }
    async fillExpiryMonth(value: string): Promise<void> {
        await this.locators.expiryMonth.fill(value);
    }
    async fillExpiryYear(value: string): Promise<void> {
        await this.locators.expiryYear.fill(value);
    }
    async clickCsc(): Promise<void> {
        await this.locators.csc.click();
    }
    async clickSubmitButton(): Promise<void> {
        await this.locators.submitButton.click();
    }
    async clickVisaImage(): Promise<void> {
        await this.locators.visaImage.click();
    }
}
