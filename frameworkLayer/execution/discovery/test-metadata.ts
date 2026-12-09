import { browserConfig } from "@config/execution/browser.config";

import { FrameworkError } from "../errors/framework-error";

import { resolveDiscoveryTestBrowser } from "../parameters/browser-resolver";

import type { ExecutionParameterInputs } from "../parameters/parameter.types";

import type { TestApproach } from "@config/execution/execution.types";

import type { DiscoveryDirectory } from "./execution-registry";

import type {
    BusinessTestMetadata,
    LogicalTestIdentity,
    ResolvedTestMetadata
} from "./discovery.types";

/**
 * Validate and normalize explicitly supplied business metadata.
 *
 * TestCaseId is optional for spec-driven tests.
 * Data-driven tests require an explicit TestCaseId.
 */
export function validateTestMetadata(
    metadata: BusinessTestMetadata,
    approach?: TestApproach
): BusinessTestMetadata {
    const { testCaseId, browser } = metadata;

    if (
        testCaseId !== undefined &&
        (typeof testCaseId !== "string" || testCaseId.trim().length === 0)
    ) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_TEST_CASE_ID",
            message: "A supplied TestCaseId must be a non-empty string."
        });
    }

    if (approach === "dataDriven" && testCaseId === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "MISSING_TEST_CASE_ID",
            message: "Data-driven tests require an explicit TestCaseId."
        });
    }

    return Object.freeze({
        ...(testCaseId === undefined ? {} : { testCaseId: testCaseId.trim() }),

        ...(browser === undefined ? {} : { browser })
    });
}

/**
 * Associate business metadata with registered hierarchy,
 * native Playwright identity and resolved browser selection.
 */
export function resolveTestMetadata(
    metadata: BusinessTestMetadata,
    directory: DiscoveryDirectory,
    nativeTestId: string,
    inputs: ExecutionParameterInputs
): ResolvedTestMetadata {
    const validated = validateTestMetadata(metadata, directory.approach);

    const browser = resolveDiscoveryTestBrowser({
        testCase: validated.browser,
        explicit: inputs.explicit.browser,
        environment: inputs.environment.browser,
        configuration: browserConfig
    });

    return Object.freeze({
        identity: Object.freeze({
            ...directory.hierarchy,
            nativeTestId,

            ...(validated.testCaseId === undefined ? {} : { testCaseId: validated.testCaseId })
        }),

        approach: directory.approach,
        browserName: browser.value
    });
}

/**
 * Generate an unambiguous logical test identity key.
 *
 * Explicit business identity takes precedence when available.
 * Otherwise, use native Playwright identity.
 */
export function createLogicalTestKey(identity: LogicalTestIdentity): string {
    if (identity.testCaseId === undefined) {
        return JSON.stringify(["native", identity.nativeTestId]);
    }

    return JSON.stringify([
        "business",
        identity.business,
        identity.brand,
        identity.product,
        identity.channel,
        identity.testCaseId
    ]);
}

/**
 * Native Playwright annotation identifying explicit
 * framework business test metadata.
 */
export const BUSINESS_METADATA_ANNOTATION = "framework:business-metadata";

/**
 * Create a native Playwright-compatible annotation.
 *
 * Approach-specific validation occurs during metadata
 * resolution using the execution registry.
 */
export function createTestMetadataAnnotation(
    metadata: BusinessTestMetadata
): Readonly<{ type: string; description: string }> {
    const validated = validateTestMetadata(metadata);

    return Object.freeze({
        type: BUSINESS_METADATA_ANNOTATION,
        description: JSON.stringify(validated)
    });
}

/**
 * Read explicitly supplied business metadata from native
 * Playwright annotations.
 *
 * Missing metadata is permitted at this stage.
 * Approach-specific validation occurs during resolution.
 */
export function readTestMetadata(
    annotations: readonly Readonly<{
        type: string;
        description?: string;
    }>[]
): BusinessTestMetadata {
    const matches = annotations.filter(
        (annotation) => annotation.type === BUSINESS_METADATA_ANNOTATION
    );

    if (matches.length === 0) {
        return Object.freeze({});
    }

    if (matches.length > 1) {
        throw new FrameworkError({
            category: "validation",
            code: "DUPLICATE_TEST_METADATA",
            message: "A test must not contain multiple business metadata annotations."
        });
    }

    const description = matches[0].description;

    if (description === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_TEST_METADATA",
            message: "Business metadata annotation requires a description."
        });
    }

    let parsed: unknown;

    try {
        parsed = JSON.parse(description);
    } catch (cause) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_TEST_METADATA",
            message: "Business metadata annotation contains invalid JSON.",
            cause
        });
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_TEST_METADATA",
            message: "Business metadata must be an object."
        });
    }

    const metadata = parsed as Record<string, unknown>;

    if (
        Object.keys(metadata).some((key) => key !== "testCaseId" && key !== "browser") ||
        (metadata.testCaseId !== undefined && typeof metadata.testCaseId !== "string") ||
        (metadata.browser !== undefined && typeof metadata.browser !== "string")
    ) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_TEST_METADATA",
            message: "Business metadata contains unsupported fields or values."
        });
    }

    return validateTestMetadata(metadata as BusinessTestMetadata);
}

/**
 * Native annotation carrying the resolved browser selected
 * during test registration.
 *
 * This annotation communicates the selection result.
 * It is not an additional browser selection source.
 */
export const RESOLVED_BROWSER_ANNOTATION = "framework:resolved-browser";

/**
 * Create a native annotation for the resolved browser.
 */
export function createResolvedBrowserAnnotation(
    browserName: ResolvedTestMetadata["browserName"]
): Readonly<{ type: string; description: string }> {
    return Object.freeze({
        type: RESOLVED_BROWSER_ANNOTATION,
        description: browserName
    });
}

/**
 * Read the resolved browser recorded during native
 * test registration.
 *
 * Missing annotations are permitted for tests using
 * the native project-level browser configuration.
 */
export function readResolvedBrowserAnnotation(
    annotations: readonly Readonly<{
        type: string;
        description?: string;
    }>[]
): ResolvedTestMetadata["browserName"] | undefined {
    const matches = annotations.filter(
        (annotation) => annotation.type === RESOLVED_BROWSER_ANNOTATION
    );

    if (matches.length === 0) {
        return undefined;
    }

    if (matches.length > 1) {
        throw new FrameworkError({
            category: "validation",
            code: "DUPLICATE_RESOLVED_BROWSER",
            message: "A test must not contain multiple resolved browser annotations."
        });
    }

    const browserName = matches[0].description;

    const supportedBrowser = Object.keys(browserConfig.browsers).find(
        (browser) => browser === browserName
    );

    if (supportedBrowser === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_RESOLVED_BROWSER",
            message: "Resolved browser annotation contains an unsupported browser.",
            details: {
                supportedBrowsers: Object.keys(browserConfig.browsers).join(", ")
            }
        });
    }

    return supportedBrowser as ResolvedTestMetadata["browserName"];
}
