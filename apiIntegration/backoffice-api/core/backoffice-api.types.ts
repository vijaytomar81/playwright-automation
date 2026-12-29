import type { EnvironmentName } from "@config/execution/environment.config";
import type { EndpointHierarchyScope } from "@config/environment/endpoint-registry.types";

export interface BackOfficeApiContext {
    readonly environment: EnvironmentName;
    readonly hierarchy: EndpointHierarchyScope;
}

export interface PartySearchRequest {
    readonly email: string;
    readonly limit?: number;
    readonly offset?: number;
}

export interface BackOfficeOperationContext {
    readonly business: string;
    readonly environment: NodeJS.ProcessEnv;
    readonly bearerToken?: string;
}
