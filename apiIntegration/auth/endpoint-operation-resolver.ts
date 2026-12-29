import { resolveEndpoint } from "@framework/execution/endpoints/endpoint-resolver";
import type { EndpointRequest } from "@config/environment/endpoint-registry.types";
import type {
    EndpointAuthenticationConfiguration,
    EndpointCredentialProfiles,
    EndpointOperationSelection,
    ResolvedEndpointOperation
} from "./endpoint.types";

/** Combine an operation's auth choice with environment-owned URLs and profile names. */
export function resolveEndpointOperation(
    request: EndpointRequest,
    operation: string,
    auth: EndpointAuthenticationConfiguration,
    selection: EndpointOperationSelection = {}
): ResolvedEndpointOperation {
    const target = resolveEndpoint(request);
    const baseUrl = selection.urlKey ? target.urls?.[selection.urlKey] : target.url;
    if (!baseUrl) {
        throw new Error(
            `The gateway URL for operation '${operation}' is not configured for this environment and hierarchy.`
        );
    }

    const apiKeyProfile = selection.credentialProfileKey
        ? target.credentialProfiles?.[selection.credentialProfileKey]
        : undefined;
    if (selection.credentialProfileKey && !apiKeyProfile) {
        throw new Error(
            `The credential profile for operation '${operation}' is not configured for this environment and hierarchy.`
        );
    }

    const configuredCredentials = target.credentials ?? {};
    const credentials: EndpointCredentialProfiles = {
        usernameProfile: configuredCredentials.usernameProfile,
        passwordProfile: configuredCredentials.passwordProfile,
        apiKeyProfile: apiKeyProfile ?? configuredCredentials.apiKeyProfile,
        bearerTokenProfile: configuredCredentials.bearerTokenProfile
    };
    return { baseUrl, auth, credentials };
}
