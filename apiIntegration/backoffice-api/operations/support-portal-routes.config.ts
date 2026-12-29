/** Business-specific Support Portal API prefixes and invoice paths. */
export const SUPPORT_PORTAL_API_PREFIX_BY_BUSINESS = Object.freeze({
    Allianz: "supportportalapi",
    Partnership: "sapiens-supportportalapi"
} as const);

export const INVOICE_PATH_BY_BUSINESS = Object.freeze({
    Allianz: "falconInvoices",
    Partnership: "ferryInvoices"
} as const);

export function getSupportPortalApiPrefix(business: string): string {
    if (business !== "Allianz" && business !== "Partnership") {
        throw new Error("Support Portal API routes are not configured for this business.");
    }
    return SUPPORT_PORTAL_API_PREFIX_BY_BUSINESS[business];
}
