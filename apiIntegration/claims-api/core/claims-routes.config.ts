/** Claims API routes, relative to the selected environment's gateway base URL. */
export const CLAIMS_API_ROUTES = Object.freeze({
    createClaim: "claimscenterapi/1.0.0/claims-center/underwriting-updates",
    updateClaim: "claimscenterapi/1.0.0/claims-center/underwriting-updates",
    fullPolicyLookup: "claimscenterapi/1.0.0/claims-center/policy-details-for-date"
} as const);
