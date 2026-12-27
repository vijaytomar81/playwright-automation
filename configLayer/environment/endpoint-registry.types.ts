import type { EnvironmentName } from "@config/execution/environment.config";

/** Resolved application target and its environment-owned credential profile names. */
export interface EndpointTarget {
    readonly url?: string;
    /** Named environment-specific gateway roots for APIs with more than one gateway. */
    readonly urls?: Readonly<Record<string, string>>;
    /** Profile references used by the API integration; contains no secret values. */
    readonly credentials?: Readonly<Record<string, string>>;
    /** Named environment-specific secret profiles selected by API operation code. */
    readonly credentialProfiles?: Readonly<Record<string, string>>;
    /** Journey paths relative to url, beginning with a single slash. */
    readonly journeys?: Readonly<Record<string, string>>;
}

export type EndpointHierarchyScope = Readonly<Partial<Record<string, string>>>;

export interface EndpointMapping {
    readonly scope: EndpointHierarchyScope;
    readonly target: EndpointTarget;
}

export interface EnvironmentEndpointConfiguration {
    readonly applications: Readonly<Record<ApplicationSystem, readonly EndpointMapping[]>>;
}

export const APPLICATION_SYSTEMS = Object.freeze([
    "CustomerPortal",
    "SAPIENS_SUPPORT_PORTAL",
    "ALLIANZ_SUPPORT_PORTAL",
    "BackdatingTool",
    "AGGTestTool",
    "BackOfficeApi",
    "TestingAPI",
    "ActiveMQPortal",
    "CTMAgg",
    "CNFAgg",
    "MSMAgg",
    "GoCoAgg",
    "GmailAPI",
    "Claims"
] as const);

export type ApplicationSystem = (typeof APPLICATION_SYSTEMS)[number];
export type EndpointRegistry = Readonly<Record<EnvironmentName, EnvironmentEndpointConfiguration>>;

export interface EndpointRequest {
    readonly environment: EnvironmentName;
    readonly application: ApplicationSystem;
    readonly hierarchy: EndpointHierarchyScope;
}
