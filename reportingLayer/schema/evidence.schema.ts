import { hierarchyLevels } from "@config/execution/hierarchy.config";

/**
 * Evidence field identifiers, labels and column order.
 * Common: 1–99, Motor: 100–199, Home: 200–299,
 * future products: 300–899, metadata: 900–999.
 */
/**
 * Common evidence fields applicable to all products.
 */
export const commonEvidenceFields = [
    // Execution fields
    { field: "scenarioId", label: "Scenario ID", order: 1 },
    { field: "scenarioName", label: "Scenario Name", order: 2 },
    { field: "testCaseId", label: "Test Case Id", order: 3 },
    { field: "testName", label: "Test Name", order: 4 },
    { field: "status", label: "Status", order: 5 },

    // Business fields
    { field: "InteractionID", label: "Interaction ID", order: 6 },
    { field: "Email", label: "Email", order: 7 },
    // Keys match what the Athena specs already attach (attachValueInTestReport / fetchAndAttach).
    // Renaming them here would move these values to the "missing fields" report.
    { field: "AnnualCoverPolicyNumber", label: "Policy Number", order: 8 },
    { field: "AnnualCoverStartDate", label: "Cover Start Date", order: 9 },
    { field: "NBStartTime", label: "NB Start Time", order: 10 },
    { field: "Premium", label: "Premium", order: 11 },
    { field: "TierFinal", label: "Tier", order: 12 },
    { field: "VoluntaryExcess", label: "VoluntaryExcess", order: 13 },
    { field: "CardNumber", label: "Card Number", order: 14 }
] as const;

/**
 * Motor-specific evidence fields.
 */
export const motorEvidenceFields = [
    // Business fields
    { field: "VRN", label: "VRN", order: 100 },
    { field: "MQSQuoteId", label: "MQS Quote Id", order: 101 },
    { field: "BritanniaPremierTierPrice", label: "Tier1 Price", order: 102 },
    { field: "BritanniaEssentialsTierPrice", label: "Tier2 Price", order: 103 },
    { field: "BritanniaTierPrice", label: "Tier3 Price", order: 104 },
    { field: "BreakdownFromQuotePage", label: "Breakdown Cover", order: 105 },
    { field: "BreakDownCoverPrice", label: "BreakDownCoverPrice", order: 106 },
    { field: "PNCDFromQuotePage", label: "PNCD", order: 107 },
    { field: "NCDPrice", label: "NCD Price", order: 108 },
    { field: "MLEFromQuotePage", label: "MotorLegalExpense", order: 109 },
    { field: "MLEPrice", label: "MotorLegalExpense Price", order: 110 },
    { field: "GHCFromQuotePage", label: "Guarenteed HireCar", order: 111 },
    { field: "GHCPrice", label: "GuarenteedHireCar Price", order: 112 },
    // specific for NB from PCW
    { field: "Tier", label: "TierSelected initial", order: 113 },
    { field: "BreakDownCover", label: "Breakdown Cover initial", order: 114 },
    { field: "GHC", label: "Guarenteed HireCar initial", order: 115 },
    { field: "MLE", label: "Motor Legal Expense initial", order: 116 },
    { field: "PNCD", label: "PNCD initial", order: 117 },
    { field: "Voluntary Excess", label: "VoluntaryExcess initial", order: 118 },
    { field: "Cover Start Date", label: "CoverStartDate initial", order: 119 },
    { field: "Payment Type", label: "PaymentType initial", order: 120 },
    { field: "AllianzEmail", label: "Email initial PCW", order: 121 }
] as const;

/**
 * Home-specific evidence fields.
 */
export const homeEvidenceFields = [
    // Business fields
] as const;

/**
 * Execution metadata applicable to all products.
 */
export const metadataEvidenceFields = [
    // Execution metadata
    { field: "retry", label: "Retry", order: 900 },
    { field: "workerId", label: "Worker ID", order: 901 },
    { field: "startTime", label: "Start Time", order: 902 },
    { field: "endTime", label: "End Time", order: 903 },
    { field: "duration", label: "Duration", order: 904 },
    { field: "error", label: "Error", order: 905 },
    {
        field: "screenshot",
        label: "Screenshot",
        order: 906,
        type: "hyperlink",
        linkText: "View Screenshot"
    },

    // Execution environment
    { field: "device", label: "Device", order: 908 },
    { field: "browser", label: "Browser", order: 909 },
    { field: "browserChannel", label: "Browser Channel", order: 910 },
    { field: "browserVersion", label: "Browser Version", order: 911 },
    { field: "viewport", label: "Viewport", order: 912 },
    { field: "headless", label: "Headless", order: 913 }
] as const;

/** Hierarchy fields follow the common fields in configured level order. */
export const hierarchyEvidenceFields = hierarchyLevels.map(({ name }, index) => ({
    field: name,
    label: name
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/^./, (letter) => letter.toUpperCase()),
    order: 20 + index
}));

/** Combined evidence columns in worksheet order. */
export const evidenceFields = Object.freeze(
    [
        ...commonEvidenceFields,
        ...hierarchyEvidenceFields,
        ...motorEvidenceFields,
        ...homeEvidenceFields,
        ...metadataEvidenceFields
    ]
        .sort((a, b) => a.order - b.order)
        .map((entry) => Object.freeze(entry))
);

export type EvidenceField = (typeof evidenceFields)[number]["field"];
export type EvidenceData = Partial<Record<EvidenceField, unknown>>;

/** Runtime field identifiers derived from the evidence schema. */
export const EvidenceData = Object.fromEntries(
    evidenceFields.map(({ field }) => [field, field])
) as { readonly [K in EvidenceField]: K };
