import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { test, expect } from "@playwright/test";

import { reportingConfig } from "@config/execution/reporting.config";
import { createRunContext } from "@framework/execution/context/run-context";

import {
    preExecution,
    removeExpiredFolderDestinations,
    removeExpiredRunDirectories
} from "@framework/execution/lifecycle/pre-execution";

import { postExecution } from "@framework/execution/lifecycle/post-execution";

import type { RawExecutionParameters } from "@framework/execution/parameters/parameter.types";

const requirements = Object.freeze({
    hierarchyRequired: false,
    environmentRequired: false
});

function createContext(projectRoot: string, explicit: RawExecutionParameters = {}) {
    return createRunContext({
        operationScope: "framework",
        projectRoot,
        inputs: {
            explicit,
            environment: {}
        },
        requirements,
        allowDiscoveryBrowserFallback: true
    });
}

async function withTemporaryProject(
    execute: (projectRoot: string) => Promise<void>
): Promise<void> {
    const projectRoot = await mkdtemp(path.join(os.tmpdir(), "framework-lifecycle-"));

    try {
        await execute(projectRoot);
    } finally {
        await rm(projectRoot, {
            recursive: true,
            force: true
        });
    }
}

test.describe("PreExecution lifecycle", () => {
    test("removes expired run folders while preserving the active run and unrelated folders", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const reportsRoot = path.join(projectRoot, "reports");
            const expiredRun = path.join(reportsRoot, "Framework_20200101_010203_004");
            const activeRun = path.join(reportsRoot, "Framework_20261216_010203_004");
            const unrelatedDirectory = path.join(reportsRoot, "data-preparation");
            await mkdir(expiredRun, { recursive: true });
            await mkdir(activeRun, { recursive: true });
            await mkdir(unrelatedDirectory, { recursive: true });

            removeExpiredRunDirectories(
                reportsRoot,
                activeRun,
                Date.now() + 31 * 24 * 60 * 60 * 1000
            );

            await expect(stat(expiredRun)).rejects.toMatchObject({ code: "ENOENT" });
            expect((await stat(activeRun)).isDirectory()).toBe(true);
            expect((await stat(unrelatedDirectory)).isDirectory()).toBe(true);
        });
    });

    test("cleans configured folder destinations at staging and run locations only", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const reportsRoot = path.join(projectRoot, reportingConfig.reportRoot);
            const activeRunDirectory = path.join(reportsRoot, "Framework_20261216_010203_004");
            const oldRunDirectory = path.join(reportsRoot, "Framework_20261215_010203_004");
            await mkdir(activeRunDirectory, { recursive: true });
            await mkdir(oldRunDirectory, { recursive: true });

            const folderNames = Object.values(reportingConfig.destinations)
                .filter((destination) => destination.type === "directory")
                .map(({ path: destinationPath }) => destinationPath);
            for (const name of folderNames) {
                await mkdir(path.join(projectRoot, name), { recursive: true });
                await mkdir(path.join(oldRunDirectory, name), { recursive: true });
                await mkdir(path.join(activeRunDirectory, name), { recursive: true });
            }

            const oldStagingRun = path.join(
                projectRoot,
                reportingConfig.destinations.allureResults.path,
                "Framework_20200101_010203_004"
            );
            await mkdir(oldStagingRun, { recursive: true });
            const activeStagingRun = path.join(
                projectRoot,
                reportingConfig.destinations.allureResults.path,
                path.basename(activeRunDirectory)
            );
            await mkdir(activeStagingRun, { recursive: true });

            const fileDestination = path.join(projectRoot, reportingConfig.destinations.json.path);
            const dataPreparation = path.join(reportsRoot, "data-preparation");
            await mkdir(path.dirname(fileDestination), { recursive: true });
            await writeFile(fileDestination, "preserve-json");
            await mkdir(dataPreparation, { recursive: true });

            removeExpiredFolderDestinations(
                projectRoot,
                reportsRoot,
                activeRunDirectory,
                Date.now() + 31 * 24 * 60 * 60 * 1000
            );

            for (const name of folderNames) {
                await expect(stat(path.join(oldRunDirectory, name))).rejects.toMatchObject({
                    code: "ENOENT"
                });
                expect((await stat(path.join(activeRunDirectory, name))).isDirectory()).toBe(true);
            }
            const expiredStagingNames = folderNames.filter(
                (name) => name !== reportingConfig.destinations.allureResults.path
            );
            for (const name of expiredStagingNames) {
                await expect(stat(path.join(projectRoot, name))).rejects.toMatchObject({
                    code: "ENOENT"
                });
            }
            expect(
                (
                    await stat(
                        path.join(projectRoot, reportingConfig.destinations.allureResults.path)
                    )
                ).isDirectory()
            ).toBe(true);
            expect((await stat(activeStagingRun)).isDirectory()).toBe(true);
            await expect(stat(oldStagingRun)).rejects.toMatchObject({ code: "ENOENT" });
            expect(await readFile(fileDestination, "utf8")).toBe("preserve-json");
            expect((await stat(dataPreparation)).isDirectory()).toBe(true);
        });
    });

    test("Creates a run-specific artifact directory", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            preExecution({
                projectRoot,
                context,
                requirements
            });

            const directory = await stat(context.artifacts.runDirectory);

            expect(directory.isDirectory()).toBe(true);
        });
    });

    test("Preserves existing reports and unrelated files", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            await mkdir(context.artifacts.reportsRoot);

            const previousRun = path.join(context.artifacts.reportsRoot, "previous-run");

            await mkdir(previousRun);

            const previousReport = path.join(previousRun, "results.json");

            const unrelatedFile = path.join(projectRoot, "preserve.txt");

            await writeFile(previousReport, "previous-results");

            await writeFile(unrelatedFile, "preserve");

            preExecution({
                projectRoot,
                context,
                requirements
            });

            expect(await readFile(previousReport, "utf8")).toBe("previous-results");

            expect(await readFile(unrelatedFile, "utf8")).toBe("preserve");
        });
    });

    test("Reserves unique directories without overwriting existing runs", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            const options = {
                projectRoot,
                context,
                requirements
            };

            const first = preExecution(options);

            const existingFile = path.join(first.artifacts.runDirectory, "preserve.txt");

            await writeFile(existingFile, "existing-artifact");

            const second = preExecution(options);
            const third = preExecution(options);

            expect(first.identity.runId).toBe(context.identity.runId);

            expect(second.identity.runId).toBe(first.identity.runId + "_001");

            expect(third.identity.runId).toBe(first.identity.runId + "_002");

            expect(second.artifacts.runDirectory).toBe(
                path.join(second.artifacts.reportsRoot, second.identity.runId)
            );

            expect((await stat(second.artifacts.runDirectory)).isDirectory()).toBe(true);
            expect((await stat(third.artifacts.runDirectory)).isDirectory()).toBe(true);

            expect(await readFile(existingFile, "utf8")).toBe("existing-artifact");
        });
    });

    test("Validates browser input before creating artifacts", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot, {
                browser: "unsupported-browser"
            });

            expect(() =>
                preExecution({
                    projectRoot,
                    context,
                    requirements
                })
            ).toThrow(expect.objectContaining({ code: "INVALID_BROWSER" }));

            await expect(stat(context.artifacts.reportsRoot)).rejects.toMatchObject({
                code: "ENOENT"
            });
        });
    });

    test("Rejects mismatched propagated artifact destinations", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            const modifiedContext = {
                ...context,
                artifacts: {
                    ...context.artifacts,
                    nativeJson: path.join(projectRoot, "unexpected.json")
                }
            };

            expect(() =>
                preExecution({
                    projectRoot,
                    context: modifiedContext,
                    requirements
                })
            ).toThrow(expect.objectContaining({ code: "INVALID_RUN_ARTIFACT_DESTINATION" }));

            await expect(stat(context.artifacts.reportsRoot)).rejects.toMatchObject({
                code: "ENOENT"
            });
        });
    });

    test("Prepares separate directories for independent runs", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const first = preExecution({
                projectRoot,
                context: createContext(projectRoot),
                requirements
            });

            const second = preExecution({
                projectRoot,
                context: createContext(projectRoot),
                requirements
            });

            expect(first.artifacts.runDirectory).not.toBe(second.artifacts.runDirectory);

            expect((await stat(first.artifacts.runDirectory)).isDirectory()).toBe(true);

            expect((await stat(second.artifacts.runDirectory)).isDirectory()).toBe(true);
        });
    });

    test("Does not modify the authoritative run context", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = createContext(projectRoot);

            const original = JSON.stringify(context);

            preExecution({
                projectRoot,
                context,
                requirements
            });

            expect(JSON.stringify(context)).toBe(original);
        });
    });
});

test.describe("PostExecution lifecycle", () => {
    const projectRoot = path.resolve("verification-project");

    test("Executes finalization operations in order", async () => {
        const context = createContext(projectRoot);

        const completed: string[] = [];

        const result = await postExecution({
            context,
            operations: [
                {
                    name: "first",
                    execute: () => {
                        completed.push("first");
                    }
                },
                {
                    name: "second",
                    execute: () => {
                        completed.push("second");
                    }
                }
            ]
        });

        expect(completed).toEqual(["first", "second"]);

        expect(result).toEqual({
            successful: true,
            completedOperations: ["first", "second"],
            failedOperations: []
        });
    });

    test("Awaits asynchronous finalization operations", async () => {
        await withTemporaryProject(async (temporaryRoot) => {
            const context = createContext(temporaryRoot);

            const destination = path.join(temporaryRoot, "finalization.txt");

            const result = await postExecution({
                context,
                operations: [
                    {
                        name: "write-finalization",
                        execute: async () => {
                            await writeFile(destination, "completed");
                        }
                    }
                ]
            });

            expect(result.successful).toBe(true);

            expect(await readFile(destination, "utf8")).toBe("completed");
        });
    });

    test("Continues after a finalization operation fails", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = preExecution({
                projectRoot,
                context: createContext(projectRoot),
                requirements
            });

            const completed: string[] = [];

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
                        name: "remaining-operation",
                        execute: () => {
                            completed.push("remaining-operation");
                        }
                    }
                ]
            });

            expect(result.successful).toBe(false);

            expect(result.failedOperations).toEqual(["intentional-failure"]);

            expect(result.completedOperations).toEqual(["remaining-operation"]);

            expect(completed).toEqual(["remaining-operation"]);
        });
    });

    test("Records multiple finalization failures", async () => {
        await withTemporaryProject(async (projectRoot) => {
            const context = preExecution({
                projectRoot,
                context: createContext(projectRoot),
                requirements
            });

            const result = await postExecution({
                context,
                operations: [
                    {
                        name: "first-failure",
                        execute: () => {
                            throw new Error("Synthetic failure one");
                        }
                    },
                    {
                        name: "second-failure",
                        execute: () => {
                            throw new Error("Synthetic failure two");
                        }
                    }
                ]
            });

            expect(result.successful).toBe(false);

            expect(result.failedOperations).toEqual(["first-failure", "second-failure"]);

            expect(result.completedOperations).toEqual([]);
        });
    });

    test("Supports finalization without applicable operations", async () => {
        const result = await postExecution({
            context: createContext(projectRoot),
            operations: []
        });

        expect(result).toEqual({
            successful: true,
            completedOperations: [],
            failedOperations: []
        });
    });

    test("Returns immutable finalization results", async () => {
        const result = await postExecution({
            context: createContext(projectRoot),
            operations: []
        });

        expect(Object.isFrozen(result)).toBe(true);

        expect(Object.isFrozen(result.completedOperations)).toBe(true);

        expect(Object.isFrozen(result.failedOperations)).toBe(true);
    });
});
