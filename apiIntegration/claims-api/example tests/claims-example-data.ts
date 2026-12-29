import type { HomeClaimUpdateFields, MotorClaimUpdateFields } from "@api/claims-api";

// Create builders generate claimNumber; add date/time fields only to override current UTC defaults.
export const motorClaimExampleData = {
    policyNumber: "",
    overrides: {}
};

export const homeClaimExampleData = {
    policyNumber: "",
    overrides: {}
};

// Update claimNumber is required; updateTime is optional and defaults to current UTC time.
export const homeClaimUpdateExampleData: {
    policyNumber: string;
    claimNumber: string;
    updates: HomeClaimUpdateFields;
} = {
    policyNumber: "",
    claimNumber: "",
    updates: {}
};

export const motorClaimUpdateExampleData: {
    policyNumber: string;
    claimNumber: string;
    updates: MotorClaimUpdateFields;
} = {
    policyNumber: "",
    claimNumber: "",
    updates: {
        lvFaultRating: "2",
        lossCause: { code: "TPHitInsured" },
        lossCircumstances: { code: "TPReverse" },
        ncdImpact: "No"
    }
};

export const motorFullPolicyLookupExampleData = { policyNumber: "", lossDate: "" };
export const homeFullPolicyLookupExampleData = { policyNumber: "", lossDate: "" };

export function requireExampleData(values: readonly string[], exampleName: string): void {
    if (values.some((value) => !value.trim())) {
        throw new Error(
            `Fill in the local ${exampleName} example data before running this example.`
        );
    }
}
