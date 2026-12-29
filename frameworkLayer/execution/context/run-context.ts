import type { OperationScope } from "@config/execution/execution.types";

import { resolveArtifactPaths } from "../artifacts/artifact-paths";
import { FrameworkError } from "../errors/framework-error";
import { reportingConfig } from "@config/execution/reporting.config";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import type {
    HierarchyConfiguration,
    ReportingConfiguration
} from "@config/execution/execution.types";

import { resolveParameters } from "../parameters/parameter-resolver";
import type { ParameterResolverConfiguration } from "../parameters/parameter-resolver";

import type {
    ExecutionParameterInputs,
    ParameterResolutionRequirements
} from "../parameters/parameter.types";

import type { ConfigurationContext, RunContext, RunIdentity } from "./context.types";

/**
 * Inputs required to construct an independent run context.
 */
export interface ConfigurationContextOptions {
    readonly operationScope: OperationScope;
    readonly inputs: ExecutionParameterInputs;
    readonly requirements: ParameterResolutionRequirements;
    readonly parameterConfiguration?: ParameterResolverConfiguration;

    /**
     * Permit provisional browser resolution during
     * native discovery-time initialization.
     *
     * Strict execution validation remains mandatory
     * before test bodies execute.
     */
    readonly allowDiscoveryBrowserFallback?: boolean;
}

/**
 * Inputs required to construct an independent execution context.
 */
export interface RunContextOptions extends ConfigurationContextOptions {
    readonly projectRoot: string;
    readonly identity?: RunIdentity;
}

/**
 * Format a local timestamp using portable filesystem
 * characters and millisecond precision.
 */
function formatLocalTimestamp(date: Date): string {
    const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

    const calendarDate =
        pad(date.getFullYear(), 4) + pad(date.getMonth() + 1) + pad(date.getDate());

    const clockTime = pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());

    return [calendarDate, clockTime, pad(date.getMilliseconds(), 3)].join("_");
}

/**
 * Generate a consumer-readable candidate run identity.
 *
 * Atomic directory reservation owns collision handling.
 * The authoritative start time remains an ISO timestamp.
 */
export function createRunIdentity(
    configuration: ConfigurationContext,
    startedAt: Date = new Date(),
    hierarchy: HierarchyConfiguration = hierarchyConfig,
    reporting: ReportingConfiguration = reportingConfig
): RunIdentity {
    const { parameters } = configuration.resolvedParameters.hierarchy;
    if (
        hierarchy.levels.some(
            ({ runIdentity }) =>
                runIdentity !== undefined &&
                !["include", "fallback", "exclude"].includes(runIdentity)
        ) ||
        hierarchy.levels.some(
            ({ runIdentityPlaceholder }) =>
                runIdentityPlaceholder !== undefined &&
                !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(runIdentityPlaceholder)
        ) ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(reporting.unspecifiedValue)
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_REPORTING_CONFIGURATION",
            message: "Run identity selection or its unspecified-value label is invalid."
        });
    }
    const identityLevels = hierarchy.levels.filter(
        ({ runIdentity }) => runIdentity !== "fallback" && runIdentity !== "exclude"
    );
    const fallbackLevels = hierarchy.levels.filter(({ runIdentity }) => runIdentity === "fallback");
    const customPlaywrightRun = process.env.CUSTOM_PLAYWRIGHT_ANY_LOCATION === "true";
    const scope =
        configuration.operationScope === "framework" && !customPlaywrightRun
            ? "Framework"
            : identityLevels
                  .map(({ name }, index) => {
                      const selected = parameters[name]?.value;
                      const fallback =
                          index === 0
                              ? fallbackLevels
                                    .map(
                                        ({ name: fallbackName }) => parameters[fallbackName]?.value
                                    )
                                    .find(Boolean)
                              : undefined;
                      const level = identityLevels[index];
                      return (
                          selected ??
                          fallback ??
                          level.runIdentityPlaceholder ??
                          reporting.unspecifiedValue
                      );
                  })
                  .join("_") || reporting.unspecifiedValue;

    return Object.freeze({
        runId: [scope, formatLocalTimestamp(startedAt)].join("_"),
        startedAt: startedAt.toISOString()
    });
}

/**
 * Preserve an immutable snapshot of the requested inputs.
 *
 * Caller-owned input objects remain unchanged.
 */
function snapshotRequestedParameters(inputs: ExecutionParameterInputs): ExecutionParameterInputs {
    return Object.freeze({
        explicit: Object.freeze({
            ...inputs.explicit
        }),
        environment: Object.freeze({
            ...inputs.environment
        })
    });
}

/**
 * Resolve immutable configuration for native Playwright
 * configuration and discovery.
 *
 * No execution identity or artifact paths are created.
 */
export function createConfigurationContext(
    options: ConfigurationContextOptions
): ConfigurationContext {
    const requestedParameters = snapshotRequestedParameters(options.inputs);

    const resolvedParameters = resolveParameters({
        inputs: requestedParameters,
        requirements: options.requirements,
        ...(options.parameterConfiguration === undefined
            ? {}
            : { configuration: options.parameterConfiguration }),
        allowDiscoveryBrowserFallback: options.allowDiscoveryBrowserFallback
    });

    return Object.freeze({
        operationScope: options.operationScope,
        requestedParameters,
        resolvedParameters
    });
}

/**
 * Construct an independent immutable execution context.
 *
 * This operation does not create directories or
 * initialize native Playwright resources.
 */
export function createRunContext(options: RunContextOptions): RunContext {
    const configuration = createConfigurationContext(options);

    const identity = options.identity ?? createRunIdentity(configuration);

    const artifacts = resolveArtifactPaths({
        projectRoot: options.projectRoot,
        runId: identity.runId
    });

    return Object.freeze({
        ...configuration,
        identity,
        artifacts
    });
}
