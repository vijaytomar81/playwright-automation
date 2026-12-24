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
    lossCauseCode?: string;
    lossCauseDescription?: string;
    lossCircumstanceCode?: string;
    lossCircumstanceDescription?: string;
    lossOriginCode?: string;
    lossOriginDescription?: string;
} = {
    policyNumber: "",
    claimNumber: "",
    lossCauseCode: "",
    lossCauseDescription: "",
    lossCircumstanceCode: "",
    lossCircumstanceDescription: "",
    lossOriginCode: "",
    lossOriginDescription: ""
};

export const motorClaimUpdateExampleData: {
    policyNumber: string;
    claimNumber: string;
    lvFaultRating?: "1" | "2" | "4";
    lossCauseCode?: string;
    lossCauseDescription?: string;
    lossCircumstanceCode?: string;
    lossCircumstanceDescription?: string;
    ncdImpact?: "Yes" | "No";
} = {
    policyNumber: "",
    claimNumber: "",
    lvFaultRating: "2" as const,
    lossCauseCode: "TPHitInsured",
    lossCircumstanceCode: "TPReverse",
    ncdImpact: "No" as const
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
