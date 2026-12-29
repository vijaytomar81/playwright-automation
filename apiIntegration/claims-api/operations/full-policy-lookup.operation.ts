import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { EndpointAuthenticationConfiguration } from "@api/auth/endpoint.types";
import { withClaimsProduct } from "../claimsUtils/claims-context.util";
import { ClaimsApiClient } from "../core/claims-api-client";
import { buildFullPolicyLookupParameters } from "../builders/full-policy-lookup.builder";

import type { ClaimsEnvironment, FullPolicyLookupRequestData } from "../core/claims.types";

export const FULL_POLICY_LOOKUP_OPERATION_ID = "fullPolicyLookup";
export const FULL_POLICY_LOOKUP_ROUTE =
    "claimscenterapi/1.0.0/claims-center/policy-details-for-date";
export const FULL_POLICY_LOOKUP_ENDPOINT = {
    urlKey: "claimsCommonGateway",
    credentialProfileKey: "fullPolicyLookup"
} as const;

/** Build validated query parameters, execute the GET, and return its response unchanged. */
export function fullPolicyLookup(
    request: APIRequestContext,
    context: ClaimsEnvironment,
    requestData: FullPolicyLookupRequestData,
    auth: EndpointAuthenticationConfiguration,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    const client = new ClaimsApiClient(
        withClaimsProduct(context, requestData.product),
        environment
    );

    return client.fullPolicyLookup(
        request,
        buildFullPolicyLookupParameters(requestData),
        auth,
        FULL_POLICY_LOOKUP_ENDPOINT,
        FULL_POLICY_LOOKUP_OPERATION_ID,
        FULL_POLICY_LOOKUP_ROUTE
    );
}
