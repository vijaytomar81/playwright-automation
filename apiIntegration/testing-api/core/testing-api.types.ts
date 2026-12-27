import type { EnvironmentName } from "@config/execution/environment.config";
import type { EndpointHierarchyScope } from "@config/environment/endpoint-registry.types";

export interface TestingApiContext {
    readonly environment: EnvironmentName;
    readonly hierarchy: EndpointHierarchyScope;
}

export interface BackdatingQueryParameters {
    readonly userReferenceId: string;
    readonly daysToMove: number;
    readonly runType: string;
    readonly isRenewalInvite: boolean;
}

/** API-specific request data is supplied by the calling test. */
export type TestingApiRequestBody = Readonly<Record<string, unknown>>;
