import type { APIRequestContext, APIResponse } from "@playwright/test";

import { CLAIMS_API_OPERATIONS } from "@config/environment/claims-operations.config";
import { resolveEndpoint } from "@framework/execution/endpoints/endpoint-resolver";

import type { ApplicationSystem, EndpointTarget } from "@config/environment/endpoint.types";
import type {
    ClaimsEnvironment,
    ClaimsRequestBody,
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

function resolveOperationUrl(target: EndpointTarget, operation: string): URL {
    const operationPath = target.operations?.[operation];
    if (operationPath === undefined) {
        throw new Error(`Claims operation is not configured: ${operation}`);
    }

    return new URL(operationPath, target.url);
}

function resolveApiKey(target: EndpointTarget, environment: NodeJS.ProcessEnv): string {
    const profile = target.credentials?.profile;
    const apiKey = profile ? environment[profile] : undefined;
    if (!apiKey) {
        throw new Error("Claims API key is missing from the selected environment secrets.");
    }

    return apiKey;
}

function safeRequestError(cause: unknown, apiKey: string): Error {
    const message = cause instanceof Error ? cause.message : String(cause);
    const encodedApiKey = encodeURIComponent(apiKey);
    const redactedMessage = message
        .replaceAll(apiKey, "[REDACTED]")
        .replaceAll(encodedApiKey, "[REDACTED]")
        .replace(/([?&](?:x-)?(?:api[_-]?key|subscription[_-]?key)=)[^&\s]*/gi, "$1[REDACTED]");
    const error = new Error(redactedMessage);
    error.name = cause instanceof Error ? cause.name : "ClaimsApiRequestError";
    return error;
}

/** Claims client; callers own business payload creation and response assertions. */
export class ClaimsApiClient {
    private readonly target: EndpointTarget;
    private readonly apiKey: string;

    constructor(context: ClaimsEnvironment, environment: NodeJS.ProcessEnv = process.env) {
        this.target = resolveClaimsTarget(context);
        this.apiKey = resolveApiKey(this.target, environment);
    }

    async createClaim(request: APIRequestContext, body: ClaimsRequestBody): Promise<APIResponse> {
        const url = resolveOperationUrl(this.target, CLAIMS_API_OPERATIONS.createClaim);
        url.searchParams.set("apikey", this.apiKey);

        try {
            return await request.post(url.toString(), {
                data: body,
                headers: { "Content-Type": "application/json" }
            });
        } catch (cause) {
            throw safeRequestError(cause, this.apiKey);
        }
    }

    async fullPolicyLookup(
        request: APIRequestContext,
        parameters: FullPolicyLookupParameters
    ): Promise<APIResponse> {
        const url = resolveOperationUrl(this.target, CLAIMS_API_OPERATIONS.fullPolicyLookup);
        url.searchParams.set("policynumber", parameters.policyNumber);
        url.searchParams.set("lossdate", parameters.lossDate);
        url.searchParams.set("apikey", this.apiKey);

        try {
            return await request.get(url.toString());
        } catch (cause) {
            throw safeRequestError(cause, this.apiKey);
        }
    }
}
