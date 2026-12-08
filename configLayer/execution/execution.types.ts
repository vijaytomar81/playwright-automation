import type { PlaywrightWorkerOptions } from "@playwright/test";

/**
 * Shared configuration values and contracts.
 *
 * Configuration contracts remain independent of runtime
 * resolution, execution context and business implementations.
 */

/**
 * Authoritative hierarchy parameter names.
 */
export const HIERARCHY_PARAMETERS = Object.freeze([
    "business",
    "brand",
    "product",
    "channel"
] as const);

export type HierarchyParameter = (typeof HIERARCHY_PARAMETERS)[number];

/**
 * Authoritative framework execution modes.
 */
export const EXECUTION_MODES = Object.freeze(["discovery", "execution"] as const);

export type ExecutionMode = (typeof EXECUTION_MODES)[number];

/**
 * Reuse the native Playwright browser contract.
 */
export type BrowserName = PlaywrightWorkerOptions["browserName"];

/**
 * Configuration-driven business hierarchy.
 */
export type BusinessHierarchy = Readonly<
    Record<string, Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>>
>;

/**
 * Named groups containing actual channel values.
 */
export type ChannelGroups = Readonly<Record<string, readonly string[]>>;

/**
 * Centralized hierarchy configuration.
 */
export interface HierarchyConfiguration {
    readonly businesses: BusinessHierarchy;
    readonly channelGroups: ChannelGroups;
}

/**
 * Independently configurable mandatory hierarchy parameters.
 */
export type MandatoryHierarchyParameters = Readonly<Record<HierarchyParameter, boolean>>;

/**
 * Optional hierarchy defaults.
 *
 * Defaults cannot satisfy mandatory parameter requirements.
 */
export type HierarchyDefaults = Readonly<Partial<Record<HierarchyParameter, string>>>;

/**
 * Environment-specific configuration.
 */
export interface EnvironmentDefinition {
    readonly application?: Readonly<Record<string, string>>;
    readonly authentication?: Readonly<Record<string, string>>;
    readonly api?: Readonly<Record<string, string>>;
}

/**
 * Centrally extensible environment definitions.
 */
export type EnvironmentConfiguration = Readonly<Record<string, EnvironmentDefinition>>;

/**
 * Browser-specific configuration.
 *
 * Additional native browser settings are introduced
 * only when required by approved functionality.
 */
export type BrowserDefinition = Readonly<Record<string, never>>;

/**
 * Centralized browser configuration and selection policies.
 */
export interface BrowserConfiguration {
    readonly browsers: Readonly<Partial<Record<BrowserName, BrowserDefinition>>>;
    readonly defaultBrowser: BrowserName;
}

/**
 * Centralized execution configuration and policies.
 */
export interface ExecutionConfiguration {
    readonly mandatoryHierarchyParameters: MandatoryHierarchyParameters;
    readonly hierarchyDefaults: HierarchyDefaults;
    readonly defaultMode: ExecutionMode;
}
