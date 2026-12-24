import type { EnvironmentName } from "@config/execution/environment.config";
import type { ActiveMqQueueDestination } from "./active-mq-queues.config";

/** Secret-free reference to the runtime profile used by an endpoint. */
export interface CredentialProfileReference {
    readonly profile: string;
}

/** Independently configured URL and credentials for one API operation. */
export interface EndpointOperationTarget {
    readonly url: string;
    readonly credentials?: CredentialProfileReference;
}

/** Resolved application target and its optional credential-profile reference. */
export interface EndpointTarget {
    readonly url: string;
    readonly credentials?: CredentialProfileReference;
    /** Named API operations with independently configured URLs and credentials. */
    readonly operations?: Readonly<Record<string, EndpointOperationTarget>>;
    /** Journey paths relative to url, beginning with a single slash. */
    readonly journeys?: Readonly<Record<string, string>>;
    /** ActiveMQ destinations available through this environment and hierarchy. */
    readonly queues?: readonly ActiveMqQueueDestination[];
}

/** Hierarchy scope explicitly associated with one configured target. */
export type EndpointHierarchyScope = Readonly<Partial<Record<string, string>>>;

/** One explicitly applicable endpoint target within a selected environment. */
export interface EndpointMapping {
    readonly scope: EndpointHierarchyScope;
    readonly target: EndpointTarget;
}

/** Systems configured for one environment; absent systems have no mappings. */
export interface EnvironmentEndpointConfiguration {
    readonly applications: Readonly<Record<ApplicationSystem, readonly EndpointMapping[]>>;
}

/** Application-centered endpoint registry consumed by the resolver. */
export const APPLICATION_SYSTEMS = Object.freeze([
    "CustomerPortal",
    "SAPIENS_SUPPORT_PORTAL",
    "ALLIANZ_SUPPORT_PORTAL",
    "BackdatingTool",
    "AGGTestTool",
    "BackOfficeApi",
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

/** Fully resolved request for one application endpoint. */
export interface EndpointRequest {
    readonly environment: EnvironmentName;
    readonly application: ApplicationSystem;
    readonly hierarchy: EndpointHierarchyScope;
}
