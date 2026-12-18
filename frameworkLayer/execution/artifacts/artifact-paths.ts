import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import type { ReportingConfiguration } from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

/**
 * Immutable absolute paths associated with one execution run.
 *
 * Resolving a path does not imply that its artifact
 * has been created or is required for the current mode.
 */
export interface ArtifactPaths {
    readonly invocationId: string;
    readonly stagingDirectory: string;
    readonly reportsRoot: string;
    readonly runDirectory: string;
    readonly activeRunMarker: string;

    readonly frameworkErrorsJson: string;

    readonly nativeJson: string;
    readonly nativeJunit: string;
    readonly playwrightReport: string;
    readonly testResults: string;

    readonly allureResults: string;
    readonly allureReport: string;
    readonly evidenceReports: string;
    readonly testData: string;
    readonly dataGenerationLogs: string;
}

/**
 * Inputs required for run-specific artifact path resolution.
 */
export interface ArtifactPathOptions {
    readonly projectRoot: string;
    readonly runId: string;
    readonly invocationId?: string;
    readonly reporting?: ReportingConfiguration;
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

/** Resolve a configured relative destination from the project root. */
export function resolveProjectDestination(
    projectRoot: string,
    name: string,
    parameter: string
): string {
    if (path.isAbsolute(name)) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_PROJECT_DESTINATION",
            message: `The configured destination must be relative: ${parameter}.`,
            details: { parameter }
        });
    }

    const segments = name.split(/[\\/]+/);
    if (
        segments.length === 0 ||
        segments.some((segment) => !segment || segment === "." || segment === "..")
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_PROJECT_DESTINATION",
            message: `The configured destination is invalid: ${parameter}.`,
            details: { parameter }
        });
    }
    segments.forEach((segment, index) => validatePathSegment(segment, `${parameter}.${index}`));

    const resolved = path.resolve(projectRoot, ...segments);
    const relative = path.relative(path.resolve(projectRoot), resolved);
    if (
        !relative ||
        relative === ".." ||
        relative.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relative)
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "UNSAFE_PROJECT_DESTINATION",
            message: `The configured destination escapes the project root: ${parameter}.`,
            details: { parameter }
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
    const invocationId = options.invocationId ?? runId;
    const reporting = options.reporting ?? reportingConfig;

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

    const reportSegments = reporting.reportRoot.split(/[\\/]/);
    if (path.isAbsolute(reporting.reportRoot) || reportSegments.length === 0) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_REPORT_ROOT",
            message: "The configured report root must be a relative path."
        });
    }
    const reportsRoot = reportSegments.reduce(
        (parent, segment, index) => resolveChildPath(parent, segment, `reportRoot.${index}`),
        normalizedRoot
    );

    const runDirectory = resolveChildPath(reportsRoot, runId, "runId");
    const stagingDirectory = resolveProjectDestination(
        normalizedRoot,
        `playwright-run-staging/${invocationId}`,
        "invocationStagingDirectory"
    );

    const resolveArtifact = (name: string, parameter: string): string =>
        resolveProjectDestination(runDirectory, name, parameter);
    const destinations = reporting.destinations;

    const artifacts: ArtifactPaths = Object.freeze({
        invocationId,
        stagingDirectory,
        reportsRoot,
        runDirectory,
        activeRunMarker: resolveArtifact("framework-active.marker", "activeRunMarker"),

        frameworkErrorsJson: resolveArtifact(
            destinations.frameworkErrors.path,
            "frameworkErrorsJson"
        ),

        nativeJson: resolveArtifact(destinations.json.path, "nativeJson"),
        nativeJunit: resolveArtifact(destinations.junit.path, "nativeJunit"),
        playwrightReport: resolveArtifact(destinations.html.path, "playwrightReport"),
        testResults: resolveArtifact(destinations.artifacts.path, "testResults"),

        allureResults: resolveArtifact(destinations.allureResults.path, "allureResults"),
        allureReport: resolveArtifact(destinations.allureReport.path, "allureReport"),
        evidenceReports: resolveArtifact(destinations.evidenceReports.path, "evidenceReports"),
        testData: resolveArtifact(destinations.testData.path, "testData"),
        dataGenerationLogs: resolveArtifact(
            destinations.dataGenerationLogs.path,
            "dataGenerationLogs"
        )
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
    const expected = resolveArtifactPaths({
        ...options,
        invocationId: options.invocationId ?? artifacts.invocationId
    });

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
    environment: NodeJS.ProcessEnv = process.env,
    reporting: ReportingConfiguration = reportingConfig,
    invocationId?: string
): void {
    const destinations = reporting.destinations;
    const stagedDirectory = invocationId
        ? resolveArtifactPaths({ projectRoot, runId: invocationId, invocationId, reporting })
              .stagingDirectory
        : undefined;

    const overrides = [
        {
            name: "PLAYWRIGHT_HTML_OUTPUT_DIR",
            destination: stagedDirectory
                ? resolveProjectDestination(stagedDirectory, destinations.html.path, "htmlStaging")
                : destinations.html.path
        },
        {
            name: "PLAYWRIGHT_HTML_REPORT",
            destination: stagedDirectory
                ? resolveProjectDestination(stagedDirectory, destinations.html.path, "htmlStaging")
                : destinations.html.path
        },
        {
            name: "PLAYWRIGHT_JSON_OUTPUT_FILE",
            destination: stagedDirectory
                ? resolveProjectDestination(stagedDirectory, destinations.json.path, "jsonStaging")
                : destinations.json.path
        },
        {
            name: "PLAYWRIGHT_JUNIT_OUTPUT_FILE",
            destination: stagedDirectory
                ? resolveProjectDestination(
                      stagedDirectory,
                      destinations.junit.path,
                      "junitStaging"
                  )
                : destinations.junit.path
        }
    ] as const;

    for (const override of overrides) {
        const value = environment[override.name];

        const expected = path.isAbsolute(override.destination)
            ? override.destination
            : path.resolve(projectRoot, override.destination);
        if (value && path.resolve(value) !== expected) {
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
