import { mkdtemp, mkdir, readFile, rm, stat, symlink, writeFile } from "node:fs/promises";

import os from "node:os";
import path from "node:path";

import { test, expect } from "@playwright/test";
import { reportingConfig } from "@config/execution/reporting.config";

import { createRunContext } from "@framework/execution/context/run-context";

import {
    publishRunContext,
    readRunContext,
    clearRunContext
} from "@framework/execution/context/context-propagation";

import { FrameworkError } from "@framework/execution/errors/framework-error";

import { createErrorRecord, persistErrorRecord } from "@framework/execution/errors/error-reporter";

import { preExecution } from "@framework/execution/lifecycle/pre-execution";

import { postExecution } from "@framework/execution/lifecycle/post-execution";

const requirements = Object.freeze({
    hierarchyRequired: false,
    environmentRequired: false
});

function createContext(projectRoot: string) {
    return createRunContext({
        operationScope: "framework",
        projectRoot,
        inputs: {
            explicit: {},
            environment: {}
        },
        requirements
    });
}

function createVerificationError(code = "VERIFICATION_ERROR"): FrameworkError {
    return new FrameworkError({
        category: "execution",
        code,
        message: "Synthetic framework verification error.",
        details: {
            operation: "verification"
        },
        cause: new Error("synthetic-private-cause")
    });
}

async function withTemporaryProject(
    execute: (projectRoot: string) => Promise<void>
): Promise<void> {
    const projectRoot = await mkdtemp(path.join(os.tmpdir(), "framework-failure-"));

    try {
        await execute(projectRoot);
    } finally {
        await rm(projectRoot, {
            recursive: true,
            force: true
        });
    }
}

test.describe("Structured framework error diagnostics", () => {
    test("Creates an immutable structured error record", () => {
        const error = createVerificationError();

        const record = createErrorRecord(error, "verification-run");

        expect(record).toMatchObject({
            runId: "verification-run",
            category: "execution",
            code: "VERIFICATION_ERROR",
            message: error.message,
            details: {
                operation: "verification"
            }
        });

        expect(new Date(record.createdAt).toISOString()).toBe(record.createdAt);

        expect(Object.isFrozen(record)).toBe(true);

        expect(Object.isFrozen(record.details)).toBe(true);
    });

    test("Excludes native causes and stack traces", () => {
        const record = createErrorRecord(createVerificationError(), "verification-run");

        expect(record).not.toHaveProperty("cause");

        expect(record).not.toHaveProperty("stack");

        expect(JSON.stringify(record)).not.toContain("synthetic-private-cause");
    });

    test("Persists structured JSON diagnostics", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const record = createErrorRecord(createVerificationError(), "verification-run");

            const destinations = {
                json: path.join(projectRoot, "framework-errors.json")
            };

            await persistErrorRecord(record, destinations);

            expect(JSON.parse(await readFile(destinations.json, "utf8"))).toEqual([record]);

            await expect(
                stat(path.join(projectRoot, "framework-errors.log"))
            ).rejects.toMatchObject({ code: "ENOENT" });
        });
    });

    test("Preserves previously persisted error records", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const destinations = {
                json: path.join(projectRoot, "framework-errors.json")
            };

            const first = createErrorRecord(
                createVerificationError("FIRST_ERROR"),
                "verification-run"
            );

            const second = createErrorRecord(
                createVerificationError("SECOND_ERROR"),
                "verification-run"
            );

            await persistErrorRecord(first, destinations);

            await persistErrorRecord(second, destinations);

            expect(JSON.parse(await readFile(destinations.json, "utf8"))).toEqual([first, second]);
        });
    });

    test("Does not overwrite malformed diagnostic artifacts", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const destinations = {
                json: path.join(projectRoot, "framework-errors.json")
            };

            await writeFile(destinations.json, "invalid-existing-json");

            await expect(
                persistErrorRecord(
                    createErrorRecord(createVerificationError(), "verification-run"),
                    destinations
                )
            ).rejects.toMatchObject({
                code: "FRAMEWORK_ERROR_PERSISTENCE_FAILED"
            });

            expect(await readFile(destinations.json, "utf8")).toBe("invalid-existing-json");
        });
    });

    test("Reports diagnostic persistence failures", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const missingDirectory = path.join(projectRoot, "missing-directory");

            const record = createErrorRecord(createVerificationError(), "verification-run");

            await expect(
                persistErrorRecord(record, {
                    json: path.join(missingDirectory, "errors.json")
                })
            ).rejects.toMatchObject({
                category: "reporting",
                code: "FRAMEWORK_ERROR_PERSISTENCE_FAILED",
                details: {
                    runId: "verification-run",
                    originalErrorCode: "VERIFICATION_ERROR"
                }
            });
        });
    });
});

test.describe("Execution failure cleanup", () => {
    test("Rejects a reports root that is an existing file", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            await writeFile(context.artifacts.reportsRoot, "preserve-existing-file");

            expect(() =>
                preExecution({
                    projectRoot,
                    context,
                    requirements
                })
            ).toThrow(
                expect.objectContaining({
                    category: "initialization"
                })
            );

            expect(await readFile(context.artifacts.reportsRoot, "utf8")).toBe(
                "preserve-existing-file"
            );
        });
    });

    test("Rejects a redirected reports root", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            const target = path.join(projectRoot, "unrelated-directory");

            await mkdir(target);

            const preservedFile = path.join(target, "preserve.txt");

            await writeFile(preservedFile, "preserve");

            await symlink(
                target,
                context.artifacts.reportsRoot,
                process.platform === "win32" ? "junction" : "dir"
            );

            expect(() =>
                preExecution({
                    projectRoot,
                    context,
                    requirements
                })
            ).toThrow(
                expect.objectContaining({
                    code: "UNSAFE_REPORTS_ROOT"
                })
            );

            expect(await readFile(preservedFile, "utf8")).toBe("preserve");

            await expect(stat(path.join(target, context.identity.runId))).rejects.toMatchObject({
                code: "ENOENT"
            });
        });
    });

    test("Attempts context cleanup after finalization failure", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = preExecution({
                projectRoot,
                context: createContext(projectRoot),
                requirements
            });

            const environment: NodeJS.ProcessEnv = {
                UNRELATED_SETTING: "preserve"
            };

            publishRunContext(context, environment);

            const result = await postExecution({
                context,
                operations: [
                    {
                        name: "intentional-failure",
                        execute: () => {
                            throw new Error("Synthetic finalization failure");
                        }
                    },
                    {
                        name: "clear-run-context",
                        execute: () => {
                            clearRunContext(environment);
                        }
                    }
                ]
            });

            expect(result.successful).toBe(false);

            expect(result.failedOperations).toEqual(["intentional-failure"]);

            expect(result.completedOperations).toEqual(["clear-run-context"]);

            expect(readRunContext(environment)).toBeUndefined();

            expect(environment.UNRELATED_SETTING).toBe("preserve");
        });
    });

    test("Keeps original execution errors separate from finalization errors", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = preExecution({
                projectRoot,
                context: createContext(projectRoot),
                requirements
            });

            const originalError = createVerificationError("ORIGINAL_EXECUTION_ERROR");

            const originalRecord = createErrorRecord(originalError, context.identity.runId);

            const result = await postExecution({
                context,
                operations: [
                    {
                        name: "failed-finalization",
                        execute: () => {
                            throw new Error("Synthetic finalization failure");
                        }
                    }
                ]
            });

            expect(result.successful).toBe(false);

            expect(originalError.code).toBe("ORIGINAL_EXECUTION_ERROR");

            expect(originalRecord.code).toBe("ORIGINAL_EXECUTION_ERROR");

            expect(originalRecord.category).toBe("execution");
        });
    });

    test("Preserves native artifacts during finalization failure", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            preExecution({
                projectRoot,
                context,
                requirements
            });

            const nativeResults = JSON.stringify({
                status: "failed"
            });

            await mkdir(path.dirname(context.artifacts.nativeJson), { recursive: true });
            await writeFile(context.artifacts.nativeJson, nativeResults);

            const result = await postExecution({
                context,
                operations: [
                    {
                        name: "failed-finalization",
                        execute: () => {
                            throw new Error("Synthetic finalization failure");
                        }
                    }
                ]
            });

            expect(result.successful).toBe(false);

            expect(await readFile(context.artifacts.nativeJson, "utf8")).toBe(nativeResults);

            const records: unknown = JSON.parse(
                await readFile(
                    path.join(
                        context.artifacts.stagingDirectory,
                        reportingConfig.destinations.frameworkErrors.path
                    ),
                    "utf8"
                )
            );

            expect(records).toEqual([
                expect.objectContaining({
                    runId: context.identity.runId,
                    category: "finalization",
                    code: "FINALIZATION_OPERATION_FAILED",
                    details: {
                        operation: "failed-finalization"
                    }
                })
            ]);
        });
    });
});
