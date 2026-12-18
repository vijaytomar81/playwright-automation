import { randomUUID } from "node:crypto";
import { lstatSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";

import { resolveArtifactPaths } from "../artifacts/artifact-paths";
import { FrameworkError } from "../errors/framework-error";

const INVOCATION_ID_KEY = "FRAMEWORK_EXECUTION_INVOCATION_ID";
const STAGING_READY_KEY = "FRAMEWORK_EXECUTION_STAGING_READY";

/** Prepare one fresh staging namespace before Playwright reporters start. */
export function prepareInvocationStaging(
    projectRoot: string,
    environment: NodeJS.ProcessEnv = process.env
): string {
    const invocationId = environment[INVOCATION_ID_KEY] ?? randomUUID();
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(invocationId)) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_INVOCATION_ID",
            message: "The execution invocation ID is not a safe path segment."
        });
    }

    environment[INVOCATION_ID_KEY] = invocationId;
    const paths = resolveArtifactPaths({
        projectRoot,
        runId: invocationId,
        invocationId
    });

    if (environment[STAGING_READY_KEY] !== invocationId) {
        const stagingRoot = path.dirname(paths.stagingDirectory);
        mkdirSync(stagingRoot, { recursive: true });
        const rootStats = lstatSync(stagingRoot);
        if (rootStats.isSymbolicLink() || !rootStats.isDirectory()) {
            throw new FrameworkError({
                category: "initialization",
                code: "UNSAFE_INVOCATION_STAGING_ROOT",
                message: "The invocation staging root must be a physical directory."
            });
        }
        try {
            mkdirSync(paths.stagingDirectory, { recursive: false });
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "EEXIST") {
                throw new FrameworkError({
                    category: "initialization",
                    code: "INVOCATION_STAGING_ALREADY_EXISTS",
                    message: "The invocation staging directory is already in use.",
                    details: { invocationId },
                    cause
                });
            }
            throw cause;
        }
        environment[STAGING_READY_KEY] = invocationId;
    }

    return invocationId;
}

/** Remove only the staging directory owned by a completed invocation. */
export function removeInvocationStaging(
    projectRoot: string,
    invocationId: string,
    stagingDirectory: string,
    environment: NodeJS.ProcessEnv = process.env
): void {
    const expected = resolveArtifactPaths({
        projectRoot,
        runId: invocationId,
        invocationId
    }).stagingDirectory;
    if (path.resolve(stagingDirectory) !== expected) {
        throw new FrameworkError({
            category: "finalization",
            code: "INVALID_INVOCATION_STAGING_PATH",
            message: "The invocation staging path does not match its owner."
        });
    }

    try {
        const stats = lstatSync(expected);
        if (stats.isSymbolicLink() || !stats.isDirectory()) {
            throw new FrameworkError({
                category: "finalization",
                code: "INVALID_INVOCATION_STAGING_DIRECTORY",
                message: "The invocation staging destination is not a physical directory."
            });
        }
        rmSync(expected, { recursive: true });
        if (environment[INVOCATION_ID_KEY] === invocationId) delete environment[INVOCATION_ID_KEY];
        if (environment[STAGING_READY_KEY] === invocationId) delete environment[STAGING_READY_KEY];
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") {
            if (environment[INVOCATION_ID_KEY] === invocationId)
                delete environment[INVOCATION_ID_KEY];
            if (environment[STAGING_READY_KEY] === invocationId)
                delete environment[STAGING_READY_KEY];
            return;
        }
        throw cause;
    }
}
