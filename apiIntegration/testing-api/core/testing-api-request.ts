import type { APIRequestContext, APIResponse } from "@playwright/test";

import { authenticateApiRequest } from "@api/auth";
import { redactSecretsInText } from "@api/common";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import type {
    TestingApiContext,
    BackdatingQueryParameters,
    TestingApiRequestBody
} from "./testing-api.types";
import { BACKDATING_TOOL_ROUTE } from "./testing-api-routes.config";

function safeRequestError(cause: unknown): Error {
    const message = cause instanceof Error ? cause.message : String(cause);
    const error = new Error(redactSecretsInText(message));
    error.name = cause instanceof Error ? cause.name : "TestingApiRequestError";
    return error;
}

export async function sendTestingApiPost(
    request: APIRequestContext,
    endpoint: ResolvedEndpointOperation,
    context: TestingApiContext,
    environment: NodeJS.ProcessEnv,
    parameters: BackdatingQueryParameters,
    body?: TestingApiRequestBody
): Promise<APIResponse> {
    const url = new URL(
        BACKDATING_TOOL_ROUTE,
        endpoint.baseUrl.endsWith("/") ? endpoint.baseUrl : `${endpoint.baseUrl}/`
    )
        .toString()
        .replace("{userReferenceId}", encodeURIComponent(parameters.userReferenceId));
    if (/\{[^}]+\}/.test(url)) throw new Error("An API route parameter is missing.");

    const business = context.hierarchy.business;
    const renewalInviteParameter =
        business === "Allianz"
            ? "isInvite"
            : business === "Partnership"
              ? "isRenewalInvite"
              : undefined;
    if (!renewalInviteParameter)
        throw new Error("Testing API backdating is not configured for this business.");

    const parsedUrl = new URL(url);
    parsedUrl.searchParams.set("daysToMove", String(parameters.daysToMove));
    parsedUrl.searchParams.set("runType", parameters.runType);
    parsedUrl.searchParams.set(renewalInviteParameter, String(parameters.isRenewalInvite));

    const authenticated = authenticateApiRequest(
        parsedUrl,
        endpoint.auth,
        endpoint.credentials,
        environment
    );
    try {
        return await request.post(authenticated.url.toString(), {
            headers: authenticated.headers,
            ...(body === undefined ? {} : { data: body })
        });
    } catch (cause) {
        throw safeRequestError(cause);
    }
}
