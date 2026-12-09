import path from "node:path";

import { playwrightSettings } from "@config/playwright.config";

import { FrameworkError } from "../errors/framework-error";

/**
 * Authoritative root directory for run-specific artifacts.
 */
const REPORTS_DIRECTORY = "reports";

/**
 * Centralized framework artifact names.
 *
 * Native Playwright artifact names remain owned by
 * the Playwright configuration.
 */
const FRAMEWORK_ARTIFACT_NAMES = Object.freeze({
    frameworkErrorsJson: "framework-errors.json",
    allureResults: "allure-results",
    allureReport: "allure-report",
    evidenceReports: "evidence-reports"
});

/**
 * Immutable absolute paths associated with one execution run.
 *
 * Resolving a path does not imply that its artifact
 * has been created or is required for the current mode.
 */
export interface ArtifactPaths {
    readonly reportsRoot: string;
    readonly runDirectory: string;

    readonly frameworkErrorsJson: string;

    readonly nativeJson: string;
    readonly nativeJunit: string;
    readonly playwrightReport: string;
    readonly testResults: string;

    readonly allureResults: string;
    readonly allureReport: string;
    readonly evidenceReports: string;
}

/**
 * Inputs required for run-specific artifact path resolution.
 */
export interface ArtifactPathOptions {
    readonly projectRoot: string;
    readonly runId: string;
}

/**
 * Windows-reserved device names are rejected on every
 * supported platform to maintain consistent path semantics.
 */
const WINDOWS_RESERVED_NAME = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i;

/**
 * Validate a portable, single-segment path name.
 *
 * Rejects traversal, separators, absolute paths,
 * unsupported characters and reserved device names.
 */
function validatePathSegment(value: string, parameter: string): void {
    const valid =
        /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value) &&
        !value.endsWith(".") &&
        !WINDOWS_RESERVED_NAME.test(value);

    if (!valid) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_ARTIFACT_PATH_SEGMENT",
            message: `Invalid artifact path segment: ${parameter}.`,
            details: {
                parameter
            }
        });
    }
}

/**
 * Resolve a validated direct child of an absolute directory.
 *
 * This additional containment check prevents a resolved
 * path from escaping its expected parent directory.
 */
function resolveChildPath(parent: string, name: string, parameter: string): string {
    validatePathSegment(name, parameter);

    const resolved = path.resolve(parent, name);

    if (path.dirname(resolved) !== parent) {
        throw new FrameworkError({
            category: "validation",
            code: "UNSAFE_ARTIFACT_PATH",
            message: `Artifact path escapes its parent: ${parameter}.`,
            details: {
                parameter
            }
        });
    }

    return resolved;
}

/**
 * Resolve all approved artifact paths for one execution run.
 *
 * This function performs no filesystem creation, deletion
 * or cleanup. Previous and unrelated runs remain untouched.
 */
export function resolveArtifactPaths(options: ArtifactPathOptions): ArtifactPaths {
    const { projectRoot, runId } = options;

    if (!path.isAbsolute(projectRoot)) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_PROJECT_ROOT",
            message: "The project root must be an absolute path.",
            details: {
                parameter: "projectRoot"
            }
        });
    }

    const normalizedRoot = path.resolve(projectRoot);

    const reportsRoot = resolveChildPath(normalizedRoot, REPORTS_DIRECTORY, "reportsRoot");

    const runDirectory = resolveChildPath(reportsRoot, runId, "runId");

    const resolveArtifact = (name: string, parameter: string): string =>
        resolveChildPath(runDirectory, name, parameter);

    const framework = FRAMEWORK_ARTIFACT_NAMES;
    const native = playwrightSettings.reporting;

    const artifacts: ArtifactPaths = Object.freeze({
        reportsRoot,
        runDirectory,

        frameworkErrorsJson: resolveArtifact(framework.frameworkErrorsJson, "frameworkErrorsJson"),

        nativeJson: resolveArtifact(native.json, "nativeJson"),
        nativeJunit: resolveArtifact(native.junit, "nativeJunit"),
        playwrightReport: resolveArtifact(native.html, "playwrightReport"),
        testResults: resolveArtifact(native.artifacts, "testResults"),

        allureResults: resolveArtifact(framework.allureResults, "allureResults"),
        allureReport: resolveArtifact(framework.allureReport, "allureReport"),
        evidenceReports: resolveArtifact(framework.evidenceReports, "evidenceReports")
    });

    validateArtifactCollisions(artifacts);

    return artifacts;
}

/**
 * Prevent multiple artifact destinations from resolving
 * to the same location, including case-insensitive
 * collisions on supported filesystems.
 */
function validateArtifactCollisions(artifacts: ArtifactPaths): void {
    const destinations = new Map<string, string>();

    for (const [key, destination] of Object.entries(artifacts)) {
        const normalized = destination.toLowerCase();
        const existing = destinations.get(normalized);

        if (existing !== undefined) {
            throw new FrameworkError({
                category: "configuration",
                code: "ARTIFACT_DESTINATION_COLLISION",
                message: "Multiple artifact destinations resolve to the same location.",
                details: {
                    artifact: key,
                    conflictingArtifact: existing
                }
            });
        }

        destinations.set(normalized, key);
    }
}

/**
 * Verify every artifact destination against the actual
 * project root and authoritative run identity.
 */
export function validateArtifactDestinations(
    options: ArtifactPathOptions,
    artifacts: ArtifactPaths
): void {
    const expected = resolveArtifactPaths(options);

    for (const [key, value] of Object.entries(expected)) {
        if (artifacts[key as keyof ArtifactPaths] !== value) {
            throw new FrameworkError({
                category: "initialization",
                code: "INVALID_RUN_ARTIFACT_DESTINATION",
                message:
                    "The propagated artifact destination does not match " +
                    "the authoritative run configuration.",
                details: {
                    artifact: key
                }
            });
        }
    }

    if (Object.keys(artifacts).length !== Object.keys(expected).length) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_RUN_ARTIFACT_STRUCTURE",
            message: "The run artifact structure contains unexpected destinations."
        });
    }
}

/**
 * Reject native reporter destination overrides that
 * conflict with centrally configured native paths.
 *
 * Native artifacts are generated at their configured
 * locations before PostExecution preservation.
 */
export function validateNativeReporterDestinations(
    projectRoot: string,
    environment: NodeJS.ProcessEnv = process.env
): void {
    const { reporting } = playwrightSettings;

    const overrides = [
        {
            name: "PLAYWRIGHT_HTML_OUTPUT_DIR",
            destination: reporting.html
        },
        {
            name: "PLAYWRIGHT_HTML_REPORT",
            destination: reporting.html
        },
        {
            name: "PLAYWRIGHT_JSON_OUTPUT_FILE",
            destination: reporting.json
        },
        {
            name: "PLAYWRIGHT_JUNIT_OUTPUT_FILE",
            destination: reporting.junit
        }
    ] as const;

    for (const override of overrides) {
        const value = environment[override.name];

        if (value && path.resolve(value) !== path.resolve(projectRoot, override.destination)) {
            throw new FrameworkError({
                category: "configuration",
                code: "NATIVE_REPORTER_DESTINATION_OVERRIDE",
                message:
                    "A native reporter environment variable conflicts " +
                    "with the configured native artifact destination.",
                details: {
                    variable: override.name
                }
            });
        }
    }
}
