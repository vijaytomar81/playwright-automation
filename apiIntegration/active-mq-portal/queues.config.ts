/** ActiveMQ destination types found in the supplied environment configuration. */
export const ACTIVE_MQ_DESTINATION_TYPES = Object.freeze(["queue"] as const);

export type ActiveMqDestinationType = (typeof ACTIVE_MQ_DESTINATION_TYPES)[number];

/** Canonical names for the distinct ActiveMQ destinations found in review.txt. */
export const activeMqQueueDestinations = Object.freeze({
    claimsImpactProcess: Object.freeze({
        key: "claimsImpactProcess",
        name: "claims.impact.process",
        type: "queue"
    }),
    directDebitDelinquencyProcessEvent: Object.freeze({
        key: "directDebitDelinquencyProcessEvent",
        name: "direct.debit.delinquency.process.event",
        type: "queue"
    }),
    directDebitMonthlyPaymentValidationInvoice: Object.freeze({
        key: "directDebitMonthlyPaymentValidationInvoice",
        name: "direct.debit.monthly.payment.validation.invoice",
        type: "queue"
    }),
    renewalClaimImpactProcess: Object.freeze({
        key: "renewalClaimImpactProcess",
        name: "renewal.claim.impact.process",
        type: "queue"
    }),
    renewalClaimImpactTrigger: Object.freeze({
        key: "renewalClaimImpactTrigger",
        name: "renewal.claim.impact.trigger",
        type: "queue"
    })
});

export type ActiveMqQueueKey = keyof typeof activeMqQueueDestinations;
export type ActiveMqQueueDestination = (typeof activeMqQueueDestinations)[ActiveMqQueueKey];
