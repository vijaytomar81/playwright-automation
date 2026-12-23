/** Stable operation identifiers shared by Claims endpoint configuration and clients. */
export const CLAIMS_API_OPERATIONS = Object.freeze({
    createClaim: "createClaim",
    fullPolicyLookup: "fullPolicyLookup"
} as const);
