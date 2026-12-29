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

export const application = Object.freeze({
    CustomerPortal: "CustomerPortal",
    SAPIENS_SUPPORT_PORTAL: "SAPIENS_SUPPORT_PORTAL",
    ALLIANZ_SUPPORT_PORTAL: "ALLIANZ_SUPPORT_PORTAL",
    BackdatingTool: "BackdatingTool",
    AGGTestTool: "AGGTestTool",
    BackOfficeApi: "BackOfficeApi",
    TestingAPI: "TestingAPI",
    ActiveMQPortal: "ActiveMQPortal",
    CTMAgg: "CTMAgg",
    CNFAgg: "CNFAgg",
    MSMAgg: "MSMAgg",
    GoCoAgg: "GoCoAgg",
    GmailAPI: "GmailAPI",
    Claims: "Claims"
} as const);

export type ApplicationSystem = (typeof application)[keyof typeof application];

export const APPLICATION_SYSTEMS: readonly ApplicationSystem[] = Object.freeze(
    Object.values(application)
);
export type EndpointRegistry = Readonly<Record<EnvironmentName, EnvironmentEndpointConfiguration>>;

export interface EndpointRequest {
    readonly environment: EnvironmentName;
    readonly application: ApplicationSystem;
    readonly hierarchy: EndpointHierarchyScope;
}
