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
export const homeClaimUpdateExampleData = {
    claimNumber: "",
    lossCauseCode: "" as string | undefined,
    lossCauseDescription: "" as string | undefined,
    lossCircumstanceCode: "" as string | undefined,
    lossCircumstanceDescription: "" as string | undefined,
    lossOriginCode: "" as string | undefined,
    lossOriginDescription: "" as string | undefined
};

export const motorClaimUpdateExampleData: {
    claimNumber: string;
    lvFaultRating?: "1" | "2" | "4";
    lossCauseCode?: string;
    lossCauseDescription?: string;
    lossCircumstanceCode?: string;
    lossCircumstanceDescription?: string;
    ncdImpact?: "Yes" | "No";
} = {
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
