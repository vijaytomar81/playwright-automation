import type { APIRequestContext, APIResponse } from "@playwright/test";

import { buildHomeClaimUpdateRequestBody } from "../builders/home-claim.builder";
import { withClaimsProduct } from "../claimsUtils/claims-context.util";
import { buildMotorClaimUpdateRequestBody } from "../builders/motor-claim.builder";
import { ClaimsApiClient } from "../core/claims-api-client";

import type { ClaimsEnvironment, ClaimsUpdateRequestData } from "../core/claims.types";

/** Build the selected full or partial update body and send it with the requested HTTP method. */
export function updateClaim(
    request: APIRequestContext,
    context: ClaimsEnvironment,
    requestData: ClaimsUpdateRequestData,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    const updatedBody =
        requestData.product === "Motor"
            ? buildMotorClaimUpdateRequestBody(requestData)
            : buildHomeClaimUpdateRequestBody(requestData);
    return new ClaimsApiClient(
        withClaimsProduct(context, requestData.product),
        environment
    ).updateClaim(request, updatedBody, requestData.httpMethod);
}
