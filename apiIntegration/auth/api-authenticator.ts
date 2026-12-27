import type {
    EndpointAuthenticationConfiguration,
    EndpointCredentialProfiles
} from "./endpoint.types";

export interface AuthenticatedApiRequest {
    readonly url: URL;
    readonly headers: Readonly<Record<string, string>>;
}

function requiredSecret(environment: NodeJS.ProcessEnv, profile: string): string {
    if (!profile)
        throw new Error("An API credential profile is not configured for this operation.");
    const value = environment[profile];
    if (!value) throw new Error(`Required API credential profile is missing: ${profile}.`);
    return value;
}

function apiKeyValue(
    url: URL,
    headers: Record<string, string>,
    configuration: Extract<EndpointAuthenticationConfiguration, { apiKey: unknown }>["apiKey"],
    credentials: EndpointCredentialProfiles,
    environment: NodeJS.ProcessEnv
): void {
    const value = requiredSecret(environment, credentials.apiKeyProfile ?? "");
    if (configuration.placement === "query") {
        url.searchParams.set(configuration.name, value);
        return;
    }
    headers[configuration.name] = value;
}

function bearerValue(
    credentials: EndpointCredentialProfiles,
    environment: NodeJS.ProcessEnv,
    runtimeToken?: string
): string {
    const token = credentials.bearerTokenProfile
        ? requiredSecret(environment, credentials.bearerTokenProfile)
        : runtimeToken;
    if (!token) throw new Error("A Bearer token is required for this API operation.");
    return token.replace(/^Bearer\s+/i, "");
}

/** Apply configured authentication without returning or logging secret values. */
export function authenticateApiRequest(
    url: URL,
    configuration: EndpointAuthenticationConfiguration | undefined,
    credentials: EndpointCredentialProfiles = {},
    environment: NodeJS.ProcessEnv = process.env,
    runtimeBearerToken?: string
): AuthenticatedApiRequest {
    const headers: Record<string, string> = {};
    if (!configuration) return { url, headers };

    switch (configuration.type) {
        case "none":
            break;
        case "basic":
        case "basic+apiKey": {
            const username = requiredSecret(environment, credentials.usernameProfile ?? "");
            const password = requiredSecret(environment, credentials.passwordProfile ?? "");
            headers.Authorization = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
            if (configuration.type === "basic+apiKey") {
                apiKeyValue(url, headers, configuration.apiKey, credentials, environment);
            }
            break;
        }
        case "bearer":
        case "bearer+apiKey": {
            headers.Authorization = `Bearer ${bearerValue(
                credentials,
                environment,
                runtimeBearerToken
            )}`;
            if (configuration.type === "bearer+apiKey") {
                apiKeyValue(url, headers, configuration.apiKey, credentials, environment);
            }
            break;
        }
        case "apiKey":
            apiKeyValue(url, headers, configuration.apiKey, credentials, environment);
            break;
    }

    return { url, headers };
}
