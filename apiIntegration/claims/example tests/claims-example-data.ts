export const motorClaimExampleData = {
    claimNumber: "",
    lossDate: "",
    lvFaultRating: "1" as const,
    policyNumber: "",
    reportedDate: "",
    updateTime: "",
    overrides: {}
};

export const homeClaimExampleData = {
    claimNumber: "",
    lossDate: "",
    lvFaultRating: "1" as const,
    policyNumber: "",
    reportedDate: "",
    updateTime: "",
    overrides: {}
};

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
