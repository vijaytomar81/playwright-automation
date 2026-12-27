import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { EndpointAuthenticationConfiguration } from "@api/auth/endpoint.types";
import { createHomeClaimRequestBody } from "../builders/home-claim.builder";
import { createMotorClaimRequestBody } from "../builders/motor-claim.builder";
import { withClaimsProduct } from "../claimsUtils/claims-context.util";
import { ClaimsApiClient } from "../core/claims-api-client";

import type { HomeClaimOptions } from "../builders/home-claim.builder";
import type { MotorClaimOptions } from "../builders/motor-claim.builder";
import type { ClaimsEnvironment } from "../core/claims.types";

export type ClaimsCreateRequestData =
    | ({ readonly product: "Motor" } & MotorClaimOptions)
    | ({ readonly product: "Home" } & HomeClaimOptions);

export const CREATE_CLAIM_OPERATION_ID = "createClaim";
export const CREATE_CLAIM_ROUTE = "claimscenterapi/1.0.0/claims-center/underwriting-updates";

export const CREATE_CLAIM_ENDPOINT = {
    urlKey: "claimsWriteGateway",
    credentialProfileKey: "createClaim"
} as const;

const supportedClaimsProducts = ["Motor", "Home"] as const;

/** Build the product-specific claim body, submit it, and return the API response unchanged. */
export function createClaim(
    request: APIRequestContext,
    context: ClaimsEnvironment,
    requestData: ClaimsCreateRequestData,
    auth: EndpointAuthenticationConfiguration,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    const suppliedProduct: unknown = (requestData as { readonly product?: unknown }).product;
    let body;
    switch (requestData.product) {
        case "Motor":
            body = createMotorClaimRequestBody(requestData);
            break;
        case "Home":
            body = createHomeClaimRequestBody(requestData);
            break;
        default:
            throw new Error(
                `Claims creation does not support product "${String(suppliedProduct)}". ` +
                    `Allowed products: ${supportedClaimsProducts.join(", ")}.`
            );
    }

    const client = new ClaimsApiClient(
        withClaimsProduct(context, requestData.product),
        environment
    );

    return client.createClaim(
        request,
        body,
        auth,
        CREATE_CLAIM_ENDPOINT,
        CREATE_CLAIM_OPERATION_ID,
        CREATE_CLAIM_ROUTE
    );
}
