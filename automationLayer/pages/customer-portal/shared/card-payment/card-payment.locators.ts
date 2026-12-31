import type { FrameLocator, Locator, Page } from "@playwright/test";

/** Native Playwright locators for the Payment page. */
export class CardPaymentLocators {
    readonly gatewayFrame: FrameLocator;
    readonly consentCardDetailsBeingStored: Locator;
    readonly cardRegisteredAtSameAddress: Locator;
    readonly continueToCardPayment: Locator;
    readonly agentPortalConsentCardDetailsBeingStored: Locator;
    readonly agentPortalCardRegisteredAtSameAddress: Locator;
    readonly cardNumberAgentPortal: Locator;
    readonly expiryMonthAndYearForAgentPortal: Locator;
    readonly cscForAgentPortal: Locator;
    readonly submitButtonForAgentPortal: Locator;
    readonly cardHolderName: Locator;
    readonly cardNumber: Locator;
    readonly expiryMonth: Locator;
    readonly expiryYear: Locator;
    readonly csc: Locator;
    readonly submitButton: Locator;
    readonly visaImage: Locator;

    constructor(protected readonly page: Page) {
        this.gatewayFrame = page
            .frameLocator("#payment-gateway-iframe")
            .frameLocator(".l-provider-iframe.nocpa.nocof");
        this.consentCardDetailsBeingStored = page.locator('label[for="storage-consent-confirm"]');
        this.cardRegisteredAtSameAddress = page.locator('label[for="payment-address-confirm"]');
        this.continueToCardPayment = page.getByRole("button", { name: "Continue to card payment" });
        this.agentPortalConsentCardDetailsBeingStored = page
            .locator("label")
            .filter({ hasText: "I consent to my card details" })
            .locator("div");
        this.agentPortalCardRegisteredAtSameAddress = page.locator(
            'label[for="payment-address-confirm"]'
        );
        this.cardNumberAgentPortal = this.gatewayFrame.getByPlaceholder("Card Number");
        this.expiryMonthAndYearForAgentPortal = this.gatewayFrame.getByPlaceholder("MMYY");
        this.cscForAgentPortal = this.gatewayFrame.getByPlaceholder("CV2");
        this.submitButtonForAgentPortal = this.gatewayFrame.getByRole("button", { name: "Submit" });
        this.cardHolderName = this.gatewayFrame.locator("#cardholderName");
        this.cardNumber = this.gatewayFrame.locator("#cardNumber");
        this.expiryMonth = this.gatewayFrame.locator("#expiryMonth");
        this.expiryYear = this.gatewayFrame.locator("#expiryYear");
        this.csc = this.gatewayFrame.locator("#csc");
        this.submitButton = this.gatewayFrame.locator("#btnSubmit");
        this.visaImage = page.locator('img[alt="visa-icon"]');
    }
}
