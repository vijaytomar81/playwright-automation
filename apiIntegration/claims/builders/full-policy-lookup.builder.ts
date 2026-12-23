import type { FullPolicyLookupRequestData, FullPolicyLookupParameters } from "../core/claims.types";

/** Build validated GET query parameters for the Full Policy Lookup operation. */
export function buildFullPolicyLookupParameters(
    parameters: FullPolicyLookupRequestData
): FullPolicyLookupParameters {
    if (!parameters.policyNumber.trim()) {
        throw new Error("Full Policy Lookup requires a policy number.");
    }
    if (!parameters.lossDate.trim() || Number.isNaN(Date.parse(parameters.lossDate))) {
        throw new Error("Full Policy Lookup requires a valid loss date.");
    }

    return {
        policyNumber: parameters.policyNumber,
        lossDate: parameters.lossDate
    };
}
