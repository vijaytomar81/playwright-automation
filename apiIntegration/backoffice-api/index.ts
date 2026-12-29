export { BackOfficeApiClient } from "./core/backoffice-api-client";
export type { BackOfficeApiContext, PartySearchRequest } from "./core/backoffice-api.types";

import type { APIRequestContext, APIResponse } from "@playwright/test";
import { BackOfficeApiClient } from "./core/backoffice-api-client";
import type { BackOfficeApiContext, PartySearchRequest } from "./core/backoffice-api.types";

/** Public operation functions used by Playwright tests. */
export function getInteraction(
    request: APIRequestContext,
    context: BackOfficeApiContext,
    interactionId: string,
    bearerToken?: string,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new BackOfficeApiClient(request, context, bearerToken, environment).getInteraction(
        interactionId
    );
}

export function searchParty(
    request: APIRequestContext,
    context: BackOfficeApiContext,
    requestData: PartySearchRequest,
    bearerToken?: string,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new BackOfficeApiClient(request, context, bearerToken, environment).searchParty(
        requestData
    );
}

export function getPartyInvoices(
    request: APIRequestContext,
    context: BackOfficeApiContext,
    userReferenceId: string,
    bearerToken?: string,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new BackOfficeApiClient(request, context, bearerToken, environment).getPartyInvoices(
        userReferenceId
    );
}

export function getPolicyDelinquencyHistory(
    request: APIRequestContext,
    context: BackOfficeApiContext,
    policyNumber: string,
    bearerToken?: string,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new BackOfficeApiClient(
        request,
        context,
        bearerToken,
        environment
    ).getPolicyDelinquencyHistory(policyNumber);
}

export function getExternalClaims(
    request: APIRequestContext,
    context: BackOfficeApiContext,
    userReferenceId: string,
    bearerToken?: string,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new BackOfficeApiClient(request, context, bearerToken, environment).getExternalClaims(
        userReferenceId
    );
}
