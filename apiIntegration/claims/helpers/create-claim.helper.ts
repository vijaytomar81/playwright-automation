import type { APIRequestContext, APIResponse } from "@playwright/test";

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

const supportedClaimsProducts = ["Motor", "Home"] as const;

/** Build the product-specific claim body, submit it, and return the API response unchanged. */
export function createClaim(
    request: APIRequestContext,
    context: ClaimsEnvironment,
    requestData: ClaimsCreateRequestData,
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

    return client.createClaim(request, body);
}
