import type { EnvironmentConfiguration } from "./execution.types";

/**
 * Authoritative supported execution environments.
 *
 * Environment-specific application, authentication and API
 * settings are configured only where applicable.
 *
 * Environment resolution and validation are handled by
 * the execution parameter resolver components.
 */
export const environmentConfig = Object.freeze({
    DEV: Object.freeze({}),
    TEST: Object.freeze({}),
    UAT: Object.freeze({}),
    DEMO: Object.freeze({}),
    NFT: Object.freeze({}),
    LOCALHOST: Object.freeze({})
} satisfies EnvironmentConfiguration);

/** Supported environment identifiers shared by endpoint configuration. */
export type EnvironmentName = keyof typeof environmentConfig;
export const ENVIRONMENT_NAMES = Object.freeze(Object.keys(environmentConfig) as EnvironmentName[]);
