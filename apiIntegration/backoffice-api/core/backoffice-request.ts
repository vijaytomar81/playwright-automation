import type { APIRequestContext, APIResponse } from "@playwright/test";

import { authenticateApiRequest } from "@api/auth";
import { redactSecretsInText } from "@api/common";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";

function safeRequestError(cause: unknown): Error {
    const message = cause instanceof Error ? cause.message : String(cause);
    const error = new Error(redactSecretsInText(message));
    error.name = cause instanceof Error ? cause.name : "BackOfficeApiRequestError";
    return error;
}

/** Resolve an integration-owned route against an environment base URL and apply configured auth. */
export async function sendBackofficeRequest(
    request: APIRequestContext,
    operation: ResolvedEndpointOperation,
    route: string,
    environment: NodeJS.ProcessEnv,
    bearerToken: string | undefined,
    method: "GET" | "POST",
    pathParameters: Readonly<Record<string, string>> = {},
    body?: unknown
): Promise<APIResponse> {
    let url = route;
    for (const [name, value] of Object.entries(pathParameters)) {
        url = url.replace(`{${name}}`, encodeURIComponent(value));
    }
    if (/\{[^}]+\}/.test(url)) throw new Error("An API route parameter is missing.");

    const authenticated = authenticateApiRequest(
        new URL(url, operation.baseUrl.endsWith("/") ? operation.baseUrl : `${operation.baseUrl}/`),
        operation.auth,
        operation.credentials,
        environment,
        bearerToken
    );
    try {
        return method === "GET"
            ? await request.get(authenticated.url.toString(), { headers: authenticated.headers })
            : await request.post(authenticated.url.toString(), {
                  headers: authenticated.headers,
                  ...(body === undefined ? {} : { data: body })
              });
    } catch (cause) {
        throw safeRequestError(cause);
    }
}
