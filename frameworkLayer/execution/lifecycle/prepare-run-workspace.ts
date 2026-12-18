import { lstatSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { ConfigurationContext, RunIdentity } from "../context/context.types";
import { reportingConfig } from "@config/execution/reporting.config";
import { createRunIdentity } from "../context/run-context";
import { resolveArtifactPaths, resolveProjectDestination } from "../artifacts/artifact-paths";
import { FrameworkError } from "../errors/framework-error";

const IDENTITY_KEY = "FRAMEWORK_EXECUTION_RUN_IDENTITY";
const READY_KEY = "FRAMEWORK_EXECUTION_RUN_READY";

/** Clear only the workspace identity owned by this completed run. */
export function clearPreparedRunWorkspace(
    runId: string,
    environment: NodeJS.ProcessEnv = process.env
): void {
    const identity = readIdentity(environment[IDENTITY_KEY]);
    if (identity?.runId !== runId) return;
    delete environment[IDENTITY_KEY];
    if (environment[READY_KEY] === runId) delete environment[READY_KEY];
}

/** Reserve the RunId folder before data preparation and native reporters run. */
export function prepareRunWorkspace(
    projectRoot: string,
    configuration: ConfigurationContext,
    environment: NodeJS.ProcessEnv = process.env
): RunIdentity {
    const inherited = readIdentity(environment[IDENTITY_KEY]);
    if (inherited && environment[READY_KEY] === inherited.runId) {
        validateReservedWorkspace(projectRoot, inherited.runId);
        return inherited;
    }

    const reportsRoot = resolveProjectDestination(
        projectRoot,
        reportingConfig.reportRoot,
        "reportRoot"
    );
    mkdirSync(reportsRoot, { recursive: true });
    const rootStats = lstatSync(reportsRoot);
    if (rootStats.isSymbolicLink() || !rootStats.isDirectory()) {
        throw new FrameworkError({
            category: "initialization",
            code: "UNSAFE_REPORTS_ROOT",
            message: "The reports root must be a physical directory."
        });
    }
    const physicalRoot = realpathSync(projectRoot);
    const physicalReportsRoot = realpathSync(reportsRoot);
    if (physicalReportsRoot !== path.resolve(physicalRoot, reportingConfig.reportRoot)) {
        throw new FrameworkError({
            category: "initialization",
            code: "UNSAFE_REPORTS_ROOT_LOCATION",
            message: "The reports root resolves outside its expected location."
        });
    }

    const baseIdentity = inherited ?? createRunIdentity(configuration);
    for (let collision = 0; ; collision += 1) {
        const runId =
            collision === 0
                ? baseIdentity.runId
                : `${baseIdentity.runId}_${String(collision).padStart(3, "0")}`;
        const identity = Object.freeze({ ...baseIdentity, runId });
        const artifacts = resolveArtifactPaths({ projectRoot, runId });
        try {
            mkdirSync(artifacts.runDirectory, { recursive: false });
            writeFileSync(artifacts.activeRunMarker, String(process.pid), { flag: "wx" });
            mkdirSync(path.dirname(artifacts.frameworkErrorsJson), { recursive: true });
            environment[IDENTITY_KEY] = JSON.stringify(identity);
            environment[READY_KEY] = runId;
            return identity;
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "EEXIST") {
                continue;
            }
            throw cause;
        }
    }
}

function readIdentity(value?: string): RunIdentity | undefined {
    if (!value) return undefined;
    try {
        const parsed: unknown = JSON.parse(value);
        if (
            typeof parsed === "object" &&
            parsed !== null &&
            "runId" in parsed &&
            typeof parsed.runId === "string" &&
            "startedAt" in parsed &&
            typeof parsed.startedAt === "string"
        ) {
            return Object.freeze({ runId: parsed.runId, startedAt: parsed.startedAt });
        }
    } catch {
        // Invalid inherited state is rejected below as a fresh identity only if no ready marker exists.
    }
    return undefined;
}

function validateReservedWorkspace(projectRoot: string, runId: string): void {
    const artifacts = resolveArtifactPaths({ projectRoot, runId });
    const directoryStats = lstatSync(artifacts.runDirectory);
    const markerStats = lstatSync(artifacts.activeRunMarker);
    if (
        directoryStats.isSymbolicLink() ||
        !directoryStats.isDirectory() ||
        markerStats.isSymbolicLink() ||
        !markerStats.isFile()
    ) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_RUN_WORKSPACE",
            message: "The inherited run workspace is not a valid reserved directory."
        });
    }
}
