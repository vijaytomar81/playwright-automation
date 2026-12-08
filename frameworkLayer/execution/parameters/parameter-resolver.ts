import { browserConfig } from "@config/execution/browser.config";
import { environmentConfig } from "@config/execution/environment.config";
import { executionConfig } from "@config/execution/execution.config";
import { hierarchyConfig } from "@config/execution/hierarchy.config";

import { EXECUTION_MODES } from "@config/execution/execution.types";

import type {
    BrowserConfiguration,
    EnvironmentConfiguration,
    ExecutionConfiguration,
    ExecutionMode,
    HierarchyConfiguration
} from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import { resolveBrowser } from "./browser-resolver";
import { resolveEnvironment } from "./environment-resolver";
import { resolveHierarchy } from "./hierarchy-resolver";

import { findCanonicalValue, resolveParameterInput } from "./parameter-utils";

import type {
    ExecutionParameterInputs,
    ParameterResolutionRequirements,
    ResolvedExecutionParameters,
    ResolvedParameter
} from "./parameter.types";

/**
 * Configuration dependencies required for parameter resolution.
 */
export interface ParameterResolverConfiguration {
    readonly hierarchy: HierarchyConfiguration;
    readonly environment: EnvironmentConfiguration;
    readonly browser: BrowserConfiguration;
    readonly execution: ExecutionConfiguration;
}

/**
 * Consolidated parameter resolution input contract.
 */
export interface ParameterResolutionOptions {
    readonly inputs: ExecutionParameterInputs;
    readonly requirements: ParameterResolutionRequirements;
    readonly configuration?: ParameterResolverConfiguration;
}

/**
 * Default configuration dependencies.
 *
 * Individual configuration files remain authoritative.
 * This collection only provides dependencies to the resolver.
 */
const defaultConfiguration: ParameterResolverConfiguration = Object.freeze({
    hierarchy: hierarchyConfig,
    environment: environmentConfig,
    browser: browserConfig,
    execution: executionConfig
});

/**
 * Resolve and validate the requested execution mode.
 */
function resolveMode(
    explicit: string | undefined,
    environment: string | undefined,
    defaultMode: ExecutionMode
): ResolvedParameter<ExecutionMode> {
    if (!EXECUTION_MODES.includes(defaultMode)) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DEFAULT_EXECUTION_MODE",
            message: "The configured default execution mode is invalid.",
            details: {
                supportedModes: EXECUTION_MODES.join(", ")
            }
        });
    }

    const input = resolveParameterInput(explicit, environment, defaultMode);

    const canonical =
        input === undefined ? undefined : findCanonicalValue(input.value, EXECUTION_MODES);

    if (input === undefined || canonical === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_EXECUTION_MODE",
            message: "Invalid execution mode. " + `Supported modes: ${EXECUTION_MODES.join(", ")}.`,
            details: {
                source: input?.source ?? "default",
                supportedModes: EXECUTION_MODES.join(", ")
            }
        });
    }

    return Object.freeze({
        value: canonical,
        source: input.source
    });
}

/**
 * Resolve execution parameters against authoritative
 * configuration and operation-specific requirements.
 *
 * Individual resolver components own their respective
 * normalization and validation responsibilities.
 */
export function resolveParameters(
    options: ParameterResolutionOptions
): ResolvedExecutionParameters {
    const configuration = options.configuration ?? defaultConfiguration;

    const { explicit, environment } = options.inputs;
    const { requirements } = options;

    const mode = resolveMode(explicit.mode, environment.mode, configuration.execution.defaultMode);

    const hierarchy = resolveHierarchy({
        explicit,
        environment,
        defaults: configuration.execution.hierarchyDefaults,
        mandatory: configuration.execution.mandatoryHierarchyParameters,
        configuration: configuration.hierarchy,
        hierarchyRequired: requirements.hierarchyRequired
    });

    const resolvedEnvironment = resolveEnvironment({
        explicit: explicit.environment,
        environment: environment.environment,
        configuration: configuration.environment,
        environmentRequired: requirements.environmentRequired
    });

    const browser = resolveBrowser({
        explicit: explicit.browser,
        environment: environment.browser,
        configuration: configuration.browser
    });

    return Object.freeze({
        hierarchy,
        environment: resolvedEnvironment,
        browser,
        mode
    });
}
