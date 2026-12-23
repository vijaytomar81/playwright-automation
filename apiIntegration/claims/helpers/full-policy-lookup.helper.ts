import type { APIRequestContext, APIResponse } from "@playwright/test";

import { withClaimsProduct } from "../claimsUtils/claims-context.util";
import { ClaimsApiClient } from "../core/claims-api-client";
import { buildFullPolicyLookupParameters } from "../builders/full-policy-lookup.builder";

import type { ClaimsEnvironment, FullPolicyLookupRequestData } from "../core/claims.types";

/** Build validated query parameters, execute the GET, and return its response unchanged. */
export function fullPolicyLookup(
    request: APIRequestContext,
    context: ClaimsEnvironment,
    requestData: FullPolicyLookupRequestData,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    const client = new ClaimsApiClient(
        withClaimsProduct(context, requestData.product),
        environment
    );

    return client.fullPolicyLookup(request, buildFullPolicyLookupParameters(requestData));
}
