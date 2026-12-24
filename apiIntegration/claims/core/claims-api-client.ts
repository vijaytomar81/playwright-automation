import type { APIRequestContext, APIResponse } from "@playwright/test";

import { CLAIMS_API_OPERATIONS } from "@config/environment/claims-operations.config";
import { resolveEndpoint } from "@framework/execution/endpoints/endpoint-resolver";
import { redactSecretsInText } from "@api/common";

import type {
    ApplicationSystem,
    EndpointOperationTarget,
    EndpointTarget
} from "@config/environment/endpoint.types";
import type {
    ClaimsEnvironment,
    ClaimsRequestBody,
    ClaimsUpdateHttpMethod,
    FullPolicyLookupParameters
} from "./claims.types";

const CLAIMS_APPLICATION: ApplicationSystem = "Claims";

function resolveClaimsTarget(context: ClaimsEnvironment): EndpointTarget {
    return resolveEndpoint({
        environment: context.environment,
        application: CLAIMS_APPLICATION,
        hierarchy: context.hierarchy
    });
}

function resolveOperationTarget(
    target: EndpointTarget,
    operation: string
): EndpointOperationTarget {
    const operationTarget = target.operations?.[operation];
    if (operationTarget === undefined) {
        throw new Error(`Claims operation is not configured: ${operation}`);
    }

    return operationTarget;
}

function resolveOperationUrl(operationTarget: EndpointOperationTarget): URL {
    return new URL(operationTarget.url);
}

function resolveApiKey(
    operationTarget: EndpointOperationTarget,
    environment: NodeJS.ProcessEnv
): string {
    const profile = operationTarget.credentials?.profile;
    const apiKey = profile ? environment[profile] : undefined;
    if (!apiKey) {
        throw new Error("Claims API key is missing from the selected environment secrets.");
    }

    return apiKey;
}

function safeRequestError(cause: unknown): Error {
    const message = cause instanceof Error ? cause.message : String(cause);
    const error = new Error(redactSecretsInText(message));
    error.name = cause instanceof Error ? cause.name : "ClaimsApiRequestError";
    return error;
}

/** Claims client; callers own business payload creation and response assertions. */
export class ClaimsApiClient {
    private readonly target: EndpointTarget;
    private readonly environment: NodeJS.ProcessEnv;

    constructor(context: ClaimsEnvironment, environment: NodeJS.ProcessEnv = process.env) {
        this.target = resolveClaimsTarget(context);
        this.environment = environment;
    }

    async createClaim(request: APIRequestContext, body: ClaimsRequestBody): Promise<APIResponse> {
        return this.submitClaim(request, body, CLAIMS_API_OPERATIONS.createClaim);
    }

    async updateClaim(
        request: APIRequestContext,
        body: ClaimsRequestBody,
        httpMethod: ClaimsUpdateHttpMethod
    ): Promise<APIResponse> {
        const operationTarget = resolveOperationTarget(
            this.target,
            CLAIMS_API_OPERATIONS.updateClaim
        );
        const url = resolveOperationUrl(operationTarget);
        url.searchParams.set("apikey", resolveApiKey(operationTarget, this.environment));

        try {
            const options = {
                data: body,
                headers: {
                    "Content-Type":
                        httpMethod === "PATCH" ? "application/merge-patch+json" : "application/json"
                }
            };
            return httpMethod === "PATCH"
                ? await request.patch(url.toString(), options)
                : await request.post(url.toString(), options);
        } catch (cause) {
            throw safeRequestError(cause);
        }
    }

    private async submitClaim(
        request: APIRequestContext,
        body: ClaimsRequestBody,
        operation: string
    ): Promise<APIResponse> {
        const operationTarget = resolveOperationTarget(this.target, operation);
        const url = resolveOperationUrl(operationTarget);
        url.searchParams.set("apikey", resolveApiKey(operationTarget, this.environment));

        try {
            return await request.post(url.toString(), {
                data: body,
                headers: { "Content-Type": "application/json" }
            });
        } catch (cause) {
            throw safeRequestError(cause);
        }
    }

    async fullPolicyLookup(
        request: APIRequestContext,
        parameters: FullPolicyLookupParameters
    ): Promise<APIResponse> {
        const operationTarget = resolveOperationTarget(
            this.target,
            CLAIMS_API_OPERATIONS.fullPolicyLookup
        );
        const url = resolveOperationUrl(operationTarget);
        url.searchParams.set("policynumber", parameters.policyNumber);
        url.searchParams.set("lossdate", parameters.lossDate);
        url.searchParams.set("apikey", resolveApiKey(operationTarget, this.environment));

        try {
            return await request.get(url.toString());
        } catch (cause) {
            throw safeRequestError(cause);
        }
    }
}
