import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { EndpointAuthenticationConfiguration } from "@api/auth/endpoint.types";
import { buildHomeClaimUpdateRequestBody } from "../builders/home-claim.builder";
import { withClaimsProduct } from "../claimsUtils/claims-context.util";
import { buildMotorClaimUpdateRequestBody } from "../builders/motor-claim.builder";
import { ClaimsApiClient } from "../core/claims-api-client";

import type { ClaimsEnvironment, ClaimsUpdateRequestData } from "../core/claims.types";

export const UPDATE_CLAIM_OPERATION_ID = "updateClaim";
export const UPDATE_CLAIM_ROUTE = "claimscenterapi/1.0.0/claims-center/underwriting-updates";
export const UPDATE_CLAIM_ENDPOINT = {
    urlKey: "claimsWriteGateway",
    credentialProfileKey: "updateClaim"
} as const;

/** Build the selected full or partial update body and send it with the requested HTTP method. */
export function updateClaim(
    request: APIRequestContext,
    context: ClaimsEnvironment,
    requestData: ClaimsUpdateRequestData,
    auth: EndpointAuthenticationConfiguration,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    const updatedBody =
        requestData.product === "Motor"
            ? buildMotorClaimUpdateRequestBody(requestData)
            : buildHomeClaimUpdateRequestBody(requestData);
    return new ClaimsApiClient(
        withClaimsProduct(context, requestData.product),
        environment
    ).updateClaim(
        request,
        updatedBody,
        requestData.httpMethod,
        auth,
        UPDATE_CLAIM_ENDPOINT,
        UPDATE_CLAIM_OPERATION_ID,
        UPDATE_CLAIM_ROUTE
    );
}
