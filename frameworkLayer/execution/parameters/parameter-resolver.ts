import { browserConfig } from "@config/execution/browser.config";
import { DATA_MODE_VALUES } from "@config/execution/data.config";
import { environmentConfig } from "@config/execution/environment.config";
import { executionConfig } from "@config/execution/execution.config";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { playwrightSettings } from "@config/playwright.config";
import type { DataMode } from "@data/types/dataLayer.types";

import { EXECUTION_MODES, TEST_APPROACHES } from "@config/execution/execution.types";

import type {
    BrowserConfiguration,
    EnvironmentConfiguration,
    ExecutionConfiguration,
    ExecutionMode,
    GenerateDataPolicy,
    HierarchyConfiguration,
    TestApproach
} from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import { resolveBrowser, resolveDiscoveryBrowser } from "./browser-resolver";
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
    readonly defaultRepeat: number;
}

/**
 * Consolidated parameter resolution input contract.
 */
export interface ParameterResolutionOptions {
    readonly inputs: ExecutionParameterInputs;
    readonly requirements: ParameterResolutionRequirements;
    readonly configuration?: ParameterResolverConfiguration;

    /**
     * Allow provisional browser resolution during native discovery.
     * Strict execution validation remains the default.
     */
    readonly allowDiscoveryBrowserFallback?: boolean;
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
    execution: executionConfig,
    defaultRepeat: playwrightSettings.execution.repeatEach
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
function resolveApproach(
    explicit: string | undefined,
    environment: string | undefined,
    defaultApproach: TestApproach
): ResolvedParameter<TestApproach> {
    if (!TEST_APPROACHES.includes(defaultApproach)) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DEFAULT_APPROACH",
            message: "The configured default test approach is invalid."
        });
    }

    const input = resolveParameterInput(explicit, environment, defaultApproach);

    const approach = input ? findCanonicalValue(input.value, TEST_APPROACHES) : undefined;

    if (!input || !approach) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_APPROACH",
            message: "The supplied test approach is invalid.",
            details: {
                source: input?.source ?? "default",
                supportedApproaches: TEST_APPROACHES.join(", ")
            }
        });
    }

    return Object.freeze({
        value: approach,
        source: input.source
    });
}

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
        configuration: configuration.hierarchy,
        hierarchyRequired: requirements.hierarchyRequired
    });

    const resolvedEnvironment = resolveEnvironment({
        explicit: explicit.environment,
        environment: environment.environment,
        configuration: configuration.environment,
        environmentRequired: requirements.environmentRequired
    });

    const browserResolver = options.allowDiscoveryBrowserFallback
        ? resolveDiscoveryBrowser
        : resolveBrowser;

    const browser = browserResolver({
        explicit: explicit.browser,
        environment: environment.browser,
        configuration: configuration.browser
    });

    const approach = resolveApproach(
        explicit.approach,
        environment.approach,
        configuration.execution.defaultApproach
    );

    const generateData = resolveGenerateData(
        explicit.generateData,
        environment.generateData,
        configuration.execution.defaultGenerateData
    );

    const dataMode = resolveDataMode(
        explicit.dataMode,
        environment.dataMode,
        configuration.execution.defaultDataMode
    );

    const repeat = resolveRepeat(explicit.repeat, environment.repeat, configuration.defaultRepeat);

    return Object.freeze({
        hierarchy,
        environment: resolvedEnvironment,
        browser,
        mode,
        approach,
        generateData,
        dataMode,
        repeat
    });
}

function resolveDataMode(
    explicit: string | undefined,
    environment: string | undefined,
    defaultValue: DataMode
): ResolvedParameter<DataMode> {
    const supportedModes: readonly DataMode[] = DATA_MODE_VALUES;
    if (!supportedModes.includes(defaultValue)) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DEFAULT_DATA_MODE",
            message: "The configured default data mode is invalid."
        });
    }
    const input = resolveParameterInput(explicit, environment, defaultValue);
    const mode = input ? findCanonicalValue(input.value, supportedModes) : undefined;
    if (!input || !mode) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_DATA_MODE",
            message: `The supplied data mode is invalid. Supported modes: ${supportedModes.join(", ")}.`,
            details: { source: input?.source ?? "default" }
        });
    }
    return Object.freeze({ value: mode, source: input.source });
}

/** Resolve the data generation/reuse policy independently of test approach. */
function resolveGenerateData(
    explicit: string | undefined,
    environment: string | undefined,
    defaultValue: GenerateDataPolicy
): ResolvedParameter<GenerateDataPolicy> {
    const supportedPolicies: readonly GenerateDataPolicy[] = [
        "generate",
        "reuse",
        "reuseOrGenerate"
    ];

    if (!supportedPolicies.includes(defaultValue)) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DEFAULT_GENERATE_DATA_POLICY",
            message: "The configured default data policy is invalid."
        });
    }

    const input = resolveParameterInput(explicit, environment);

    if (input === undefined) {
        return Object.freeze({ value: defaultValue, source: "default" });
    }

    const value = input?.value.trim().toLowerCase();

    if (value !== "true" && value !== "false") {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_GENERATE_DATA",
            message: "GENERATE_DATA must be true or false.",
            details: { source: input?.source ?? "default" }
        });
    }

    return Object.freeze({
        value: value === "true" ? "generate" : "reuse",
        source: input.source
    });
}

/**
 * Validation policy for independent framework operations.
 *
 * Business-specific operations supply their own requirements.
 */
export const frameworkRequirements: ParameterResolutionRequirements = Object.freeze({
    hierarchyRequired: false,
    environmentRequired: false
});

/**
 * Validation policy for environment-dependent consumer
 * discovery and execution operations.
 *
 * Mandatory hierarchy parameters remain controlled by
 * the authoritative execution configuration.
 */
export const automationRequirements: ParameterResolutionRequirements = Object.freeze({
    hierarchyRequired: true,
    environmentRequired: true
});

/**
 * Validation policy for environment-independent
 * native consumer discovery.
 *
 * Omitted hierarchy and environment parameters
 * must not prevent native Playwright discovery.
 * Supplied values and relationships remain validated.
 *
 * Mandatory requirements are enforced during execution.
 */
export const automationDiscoveryRequirements: ParameterResolutionRequirements = Object.freeze({
    hierarchyRequired: false,
    environmentRequired: false
});

/**
 * Strictly validate the original requested execution inputs.
 *
 * Provisional discovery browser fallback is not permitted.
 */
export function validateExecutionParameters(
    inputs: ExecutionParameterInputs,
    requirements: ParameterResolutionRequirements
): ResolvedExecutionParameters {
    return resolveParameters({
        inputs,
        requirements,
        allowDiscoveryBrowserFallback: false
    });
}

/**
 * Resolve the execution-level repeat frequency.
 *
 * Explicit input takes precedence over environment input,
 * followed by the configured default.
 */
function resolveRepeat(
    explicit: string | undefined,
    environment: string | undefined,
    defaultRepeat: number
): ResolvedParameter<number> {
    const input = resolveParameterInput(explicit, environment, String(defaultRepeat));

    const value = input?.value.trim() ?? "";
    const repeat = Number(value);

    if (!/^[0-9]+$/.test(value) || !Number.isSafeInteger(repeat) || repeat < 1) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_REPEAT",
            message: "Repeat must be a positive integer.",
            details: {
                source: input?.source ?? "default"
            }
        });
    }

    return Object.freeze({
        value: repeat,
        source: input?.source ?? "default"
    });
}

/**
 * Select the validation requirements for the current
 * operation without duplicating parameter rules.
 */
export function resolveOperationRequirements(
    automationOperation: boolean,
    mode: ExecutionMode,
    environmentDependentDiscovery = false
): ParameterResolutionRequirements {
    if (!automationOperation) {
        return frameworkRequirements;
    }

    if (mode === "execution" || environmentDependentDiscovery) {
        return automationRequirements;
    }

    return automationDiscoveryRequirements;
}
