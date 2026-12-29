import type { APIRequestContext, APIResponse } from "@playwright/test";

import { authenticateApiRequest } from "@api/auth";
import { resolveEndpointOperation } from "@api/auth";
import { redactSecretsInText } from "@api/common";
import type { ApplicationSystem } from "@config/environment/endpoint-registry.types";

import type {
    EndpointAuthenticationConfiguration,
    EndpointOperationSelection,
    ResolvedEndpointOperation
} from "@api/auth/endpoint.types";
import type {
    ClaimsEnvironment,
    ClaimsRequestBody,
    ClaimsUpdateHttpMethod,
    FullPolicyLookupParameters
} from "./claims.types";

const CLAIMS_APPLICATION: ApplicationSystem = "Claims";

function safeRequestError(cause: unknown): Error {
    const message = cause instanceof Error ? cause.message : String(cause);
    const error = new Error(redactSecretsInText(message));
    error.name = cause instanceof Error ? cause.name : "ClaimsApiRequestError";
    return error;
}

/** Claims client; callers own business payload creation and response assertions. */
export class ClaimsApiClient {
    private readonly context: ClaimsEnvironment;
    private readonly environment: NodeJS.ProcessEnv;

    constructor(context: ClaimsEnvironment, environment: NodeJS.ProcessEnv = process.env) {
        this.context = context;
        this.environment = environment;
    }

    async createClaim(
        request: APIRequestContext,
        body: ClaimsRequestBody,
        auth: EndpointAuthenticationConfiguration,
        selection: EndpointOperationSelection,
        operationId: string,
        route: string
    ): Promise<APIResponse> {
        const operationTarget = this.resolveOperation(operationId, auth, selection);
        return this.submitClaim(request, body, operationTarget, route);
    }

    async updateClaim(
        request: APIRequestContext,
        body: ClaimsRequestBody,
        httpMethod: ClaimsUpdateHttpMethod,
        auth: EndpointAuthenticationConfiguration,
        selection: EndpointOperationSelection,
        operationId: string,
        route: string
    ): Promise<APIResponse> {
        const operationTarget = this.resolveOperation(operationId, auth, selection);
        const authenticated = authenticateApiRequest(
            this.operationUrl(operationTarget, route),
            operationTarget.auth,
            operationTarget.credentials,
            this.environment
        );

        try {
            const options = {
                data: body,
                headers: {
                    ...authenticated.headers,
                    "Content-Type":
                        httpMethod === "PATCH" ? "application/merge-patch+json" : "application/json"
                }
            };
            return httpMethod === "PATCH"
                ? await request.patch(authenticated.url.toString(), options)
                : await request.post(authenticated.url.toString(), options);
        } catch (cause) {
            throw safeRequestError(cause);
        }
    }

    private async submitClaim(
        request: APIRequestContext,
        body: ClaimsRequestBody,
        operation: ResolvedEndpointOperation,
        route: string
    ): Promise<APIResponse> {
        const authenticated = authenticateApiRequest(
            this.operationUrl(operation, route),
            operation.auth,
            operation.credentials,
            this.environment
        );

        try {
            return await request.post(authenticated.url.toString(), {
                data: body,
                headers: { ...authenticated.headers, "Content-Type": "application/json" }
            });
        } catch (cause) {
            throw safeRequestError(cause);
        }
    }

    async fullPolicyLookup(
        request: APIRequestContext,
        parameters: FullPolicyLookupParameters,
        auth: EndpointAuthenticationConfiguration,
        selection: EndpointOperationSelection,
        operationId: string,
        route: string
    ): Promise<APIResponse> {
        const operationTarget = this.resolveOperation(operationId, auth, selection);
        const authenticated = authenticateApiRequest(
            this.operationUrl(operationTarget, route),
            operationTarget.auth,
            operationTarget.credentials,
            this.environment
        );
        authenticated.url.searchParams.set("policynumber", parameters.policyNumber);
        authenticated.url.searchParams.set("lossdate", parameters.lossDate);

        try {
            return await request.get(authenticated.url.toString(), {
                headers: authenticated.headers
            });
        } catch (cause) {
            throw safeRequestError(cause);
        }
    }

    private resolveOperation(
        operation: string,
        auth: EndpointAuthenticationConfiguration,
        selection: EndpointOperationSelection
    ): ResolvedEndpointOperation {
        return resolveEndpointOperation(
            {
                environment: this.context.environment,
                application: CLAIMS_APPLICATION,
                hierarchy: this.context.hierarchy
            },
            operation,
            auth,
            selection
        );
    }

    private operationUrl(operation: ResolvedEndpointOperation, route: string): URL {
        return new URL(
            route,
            operation.baseUrl.endsWith("/") ? operation.baseUrl : `${operation.baseUrl}/`
        );
    }
}
