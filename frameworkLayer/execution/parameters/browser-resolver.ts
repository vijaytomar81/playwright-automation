import { BROWSER_SELECTION_SOURCES } from "@config/execution/execution.types";

import type {
    BrowserConfiguration,
    BrowserName,
    BrowserSelectionSource
} from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import { findCanonicalValue, resolveParameterInput } from "./parameter-utils";

import type {
    BrowserParameterSource,
    ResolvedBrowserParameter,
    ResolvedParameter
} from "./parameter.types";

/**
 * Execution-level browser resolution inputs.
 */
export interface BrowserResolutionOptions {
    readonly explicit?: string;
    readonly environment?: string;
    readonly configuration: BrowserConfiguration;
}

/**
 * Individual test browser resolution inputs.
 */
export interface TestBrowserResolutionOptions extends BrowserResolutionOptions {
    readonly testCase?: string;
}

/** Treat a blank data-driven browser cell as no case-level override. */
export function normalizeTestCaseBrowser(value?: string): string | undefined {
    return value?.trim() || undefined;
}

/**
 * Validate the authoritative browser selection policy.
 */
function validateBrowserConfiguration(configuration: BrowserConfiguration): readonly BrowserName[] {
    const supportedBrowsers = Object.keys(configuration.browsers) as BrowserName[];

    if (!supportedBrowsers.includes(configuration.defaultBrowser)) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DEFAULT_BROWSER",
            message: "The configured default browser is not supported.",
            details: {
                defaultBrowser: configuration.defaultBrowser,
                supportedBrowsers: supportedBrowsers.join(", ")
            }
        });
    }

    const priority = configuration.selectionPriority;

    if (
        !Array.isArray(priority) ||
        priority.length !== BROWSER_SELECTION_SOURCES.length ||
        new Set(priority).size !== BROWSER_SELECTION_SOURCES.length ||
        !BROWSER_SELECTION_SOURCES.every((source) => priority.includes(source))
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_BROWSER_SELECTION_PRIORITY",
            message: "Browser selection priority must contain every supported source exactly once.",
            details: {
                supportedSources: BROWSER_SELECTION_SOURCES.join(", ")
            }
        });
    }

    return supportedBrowsers;
}

/**
 * Normalize and validate an individual supplied browser value.
 *
 * An absent value remains absent. An invalid supplied value
 * must not silently fall back to another source.
 */
function validateBrowserValue<TSource extends BrowserParameterSource>(
    value: string | undefined,
    source: TSource,
    supportedBrowsers: readonly BrowserName[]
): ResolvedParameter<BrowserName, TSource> | undefined {
    if (value === undefined) {
        return undefined;
    }

    const canonical = findCanonicalValue(value, supportedBrowsers);

    if (canonical === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_BROWSER",
            message:
                "Invalid browser selection. " +
                `Supported browsers: ${supportedBrowsers.join(", ")}.`,
            details: {
                source,
                supportedBrowsers: supportedBrowsers.join(", ")
            }
        });
    }

    return Object.freeze({
        value: canonical,
        source
    });
}

/**
 * Resolve an individual test browser using the configured
 * selection priority.
 *
 * Explicit execution input retains precedence over the
 * BROWSER environment variable within the execution source.
 */
export function resolveTestBrowser(
    options: TestBrowserResolutionOptions
): ResolvedBrowserParameter {
    const { configuration } = options;

    const supportedBrowsers = validateBrowserConfiguration(configuration);

    const executionInput = resolveParameterInput(options.explicit, options.environment);

    const candidates: Readonly<
        Record<BrowserSelectionSource, ResolvedBrowserParameter | undefined>
    > = Object.freeze({
        testCase: validateBrowserValue(options.testCase, "testCase", supportedBrowsers),

        execution:
            executionInput === undefined
                ? undefined
                : validateBrowserValue(
                      executionInput.value,
                      executionInput.source,
                      supportedBrowsers
                  ),

        default: Object.freeze({
            value: configuration.defaultBrowser,
            source: "default"
        })
    });

    for (const source of configuration.selectionPriority) {
        const candidate = candidates[source];

        if (candidate !== undefined) {
            return candidate;
        }
    }

    throw new FrameworkError({
        category: "configuration",
        code: "UNRESOLVED_BROWSER",
        message: "No browser could be resolved from the configured selection priority."
    });
}

/**
 * Resolve the execution-level browser without test-specific
 * metadata, preserving the existing parameter source contract.
 */
export function resolveBrowser(options: BrowserResolutionOptions): ResolvedParameter<BrowserName> {
    const resolved = resolveTestBrowser({
        explicit: options.explicit,
        environment: options.environment,
        configuration: options.configuration
    });

    if (resolved.source === "testCase") {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_EXECUTION_BROWSER_SOURCE",
            message: "Execution-level browser resolution cannot use a test-case source."
        });
    }

    return Object.freeze({
        value: resolved.value,
        source: resolved.source
    });
}

/**
 * Resolve a provisional browser for native test discovery.
 *
 * Invalid execution browser input must not prevent logical
 * discovery. Configuration errors remain fatal.
 *
 * Strict execution validation must subsequently validate
 * the original requested browser input.
 */
export function resolveDiscoveryBrowser(
    options: BrowserResolutionOptions
): ResolvedParameter<BrowserName> {
    try {
        return resolveBrowser(options);
    } catch (error) {
        if (
            !(error instanceof FrameworkError) ||
            error.category !== "validation" ||
            error.code !== "INVALID_BROWSER"
        ) {
            throw error;
        }

        return resolveBrowser({
            configuration: options.configuration
        });
    }
}

/**
 * Resolve an individual test browser during native discovery.
 *
 * Invalid execution browser input is temporarily excluded
 * from resolution. Test-specific browser validation and
 * configuration validation remain mandatory.
 *
 * Strict execution validation remains responsible for
 * rejecting the original invalid execution browser input.
 */
export function resolveDiscoveryTestBrowser(
    options: TestBrowserResolutionOptions
): ResolvedBrowserParameter {
    try {
        return resolveTestBrowser(options);
    } catch (error) {
        if (
            !(error instanceof FrameworkError) ||
            error.category !== "validation" ||
            error.code !== "INVALID_BROWSER" ||
            (error.details.source !== "explicit" && error.details.source !== "environment")
        ) {
            throw error;
        }

        return resolveTestBrowser({
            testCase: options.testCase,
            configuration: options.configuration
        });
    }
}
