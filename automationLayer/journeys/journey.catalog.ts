/** Named journey variants available to business test authors. */
export const journeyCatalog = Object.freeze({
    newBusiness: Object.freeze({
        Annual: "annual",
        Monthly: "monthly"
    })
});

export type NewBusinessJourneyVariant = keyof typeof journeyCatalog.newBusiness;
export type NewBusinessPaymentFrequency =
    (typeof journeyCatalog.newBusiness)[NewBusinessJourneyVariant];
