// Add lossDate, reportedDate, or updateTime here only to override the current UTC defaults.
export const motorClaimExampleData = {
    claimNumber: "",
    lvFaultRating: "1" as const,
    policyNumber: "",
    overrides: {}
};

export const homeClaimExampleData = {
    claimNumber: "",
    lvFaultRating: "1" as const,
    policyNumber: "",
    overrides: {}
};

// Add updateTime to either updateClaim call to override its current UTC default.
export const homeClaimUpdateExampleData = {
    lossCauseCode: ""
};

export const motorClaimUpdateExampleData = {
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
