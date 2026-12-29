/** API authentication behavior declared by an individual operation. */
export interface ApiKeyAuthentication {
    readonly placement: "header" | "query";
    readonly name: string;
}

export type EndpointAuthenticationConfiguration =
    | { readonly type: "none" }
    | { readonly type: "basic" }
    | { readonly type: "bearer" }
    | { readonly type: "apiKey"; readonly apiKey: ApiKeyAuthentication }
    | { readonly type: "basic+apiKey"; readonly apiKey: ApiKeyAuthentication }
    | { readonly type: "bearer+apiKey"; readonly apiKey: ApiKeyAuthentication };

/** Secret profile names supplied by the selected environment mapping. */
export interface EndpointCredentialProfiles {
    readonly usernameProfile?: string;
    readonly passwordProfile?: string;
    readonly apiKeyProfile?: string;
    readonly bearerTokenProfile?: string;
}

export interface EndpointOperationTarget {
    readonly auth: EndpointAuthenticationConfiguration;
}

export interface ResolvedEndpointOperation extends EndpointOperationTarget {
    readonly baseUrl: string;
    readonly credentials: EndpointCredentialProfiles;
}

/** Named environment URL and credential-profile slots selected by an operation. */
export interface EndpointOperationSelection {
    readonly urlKey?: string;
    readonly credentialProfileKey?: string;
}
