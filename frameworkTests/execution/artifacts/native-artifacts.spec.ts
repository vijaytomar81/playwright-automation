import path from "node:path";

import { mkdir, readFile, writeFile, readdir } from "node:fs/promises";

import { test, expect } from "@playwright/test";

import { reportingConfig } from "@config/execution/reporting.config";

import { createRunContext } from "@framework/execution/context/run-context";

import { frameworkRequirements } from "@framework/execution/parameters/parameter-resolver";

import { preExecution } from "@framework/execution/lifecycle/pre-execution";

import {
    postExecution,
    preserveNativeArtifacts
} from "@framework/execution/lifecycle/post-execution";

async function prepareRun(projectRoot: string, marker?: string) {
    const context = createRunContext({
        projectRoot,
        operationScope: "framework",
        inputs: {
            explicit: {},
            environment: {}
        },
        requirements: frameworkRequirements
    });
    if (marker)
        await createNativeArtifacts(projectRoot, context.artifacts.stagingDirectory, marker);

    return preExecution({
        projectRoot,
        context,
        requirements: frameworkRequirements
    });
}

async function createNativeArtifacts(
    projectRoot: string,
    stagingDirectory: string,
    marker: string
): Promise<void> {
    const reporting = reportingConfig.destinations;

    const resolveStaged = (destination: string): string => path.join(stagingDirectory, destination);
    const htmlDirectory = resolveStaged(reporting.html.path);

    const testResultsDirectory = resolveStaged(reporting.artifacts.path);

    await mkdir(path.join(htmlDirectory, "data"), {
        recursive: true
    });

    await mkdir(path.join(testResultsDirectory, "test-001"), {
        recursive: true
    });

    await writeFile(path.join(htmlDirectory, "index.html"), `<html>${marker}</html>`, "utf8");

    await writeFile(
        path.join(htmlDirectory, "data", "attachment.bin"),
        Buffer.from([0, 1, 2, 127, 128, 255])
    );

    await mkdir(path.dirname(resolveStaged(reporting.json.path)), { recursive: true });
    await writeFile(resolveStaged(reporting.json.path), JSON.stringify({ marker }), "utf8");

    await writeFile(resolveStaged(reporting.junit.path), `<testsuites name="${marker}"/>`, "utf8");

    await writeFile(
        path.join(testResultsDirectory, "test-001", "trace.zip"),
        Buffer.from([80, 75, 3, 4, 0, 255])
    );
}

async function snapshotDirectory(
    directory: string,
    relativeDirectory = ""
): Promise<Record<string, string>> {
    const snapshot: Record<string, string> = {};

    const entries = await readdir(path.join(directory, relativeDirectory), { withFileTypes: true });

    for (const entry of entries) {
        const relativePath = path.join(relativeDirectory, entry.name);

        if (entry.isDirectory()) {
            Object.assign(snapshot, await snapshotDirectory(directory, relativePath));
        } else if (entry.isFile()) {
            snapshot[relativePath.split(path.sep).join("/")] = (
                await readFile(path.join(directory, relativePath))
            ).toString("base64");
        }
    }

    return snapshot;
}

test.describe("Native artifact preservation", () => {
    test("Preserves native JSON and JUnit reports byte for byte", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        const context = await prepareRun(projectRoot, "first-run");

        await preserveNativeArtifacts(projectRoot, context);

        expect(await readFile(context.artifacts.nativeJson)).toEqual(
            await readFile(
                path.join(
                    context.artifacts.stagingDirectory,
                    reportingConfig.destinations.json.path
                )
            )
        );

        expect(await readFile(context.artifacts.nativeJunit)).toEqual(
            await readFile(
                path.join(
                    context.artifacts.stagingDirectory,
                    reportingConfig.destinations.junit.path
                )
            )
        );
    });

    test("Preserves complete native HTML report directory", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        const context = await prepareRun(projectRoot, "html-run");

        await preserveNativeArtifacts(projectRoot, context);

        expect(await snapshotDirectory(context.artifacts.playwrightReport)).toEqual(
            await snapshotDirectory(
                path.join(
                    context.artifacts.stagingDirectory,
                    reportingConfig.destinations.html.path
                )
            )
        );
    });

    test("Preserves nested binary execution artifacts", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        const context = await prepareRun(projectRoot, "binary-run");

        await preserveNativeArtifacts(projectRoot, context);

        expect(await snapshotDirectory(context.artifacts.testResults)).toEqual(
            await snapshotDirectory(
                path.join(
                    context.artifacts.stagingDirectory,
                    reportingConfig.destinations.artifacts.path
                )
            )
        );
    });

    test("Preserves native source artifacts after copying", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        const context = await prepareRun(projectRoot, "source-run");

        const before = await snapshotDirectory(context.artifacts.stagingDirectory);

        await preserveNativeArtifacts(projectRoot, context);

        const after = await snapshotDirectory(context.artifacts.stagingDirectory);

        for (const [file, contents] of Object.entries(before)) {
            expect(after[file]).toBe(contents);
        }
    });

    test("Protects previous run artifacts during subsequent runs", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        const first = await prepareRun(projectRoot, "first-run");

        await preserveNativeArtifacts(projectRoot, first);

        const firstSnapshot = await snapshotDirectory(first.artifacts.runDirectory);

        const second = await prepareRun(projectRoot, "second-run");

        await preserveNativeArtifacts(projectRoot, second);

        expect(second.identity.runId).not.toBe(first.identity.runId);

        expect(second.artifacts.runDirectory).not.toBe(first.artifacts.runDirectory);

        expect(await snapshotDirectory(first.artifacts.runDirectory)).toEqual(firstSnapshot);

        expect(JSON.parse(await readFile(first.artifacts.nativeJson, "utf8"))).toEqual({
            marker: "first-run"
        });

        expect(JSON.parse(await readFile(second.artifacts.nativeJson, "utf8"))).toEqual({
            marker: "second-run"
        });
    });

    test("Rejects overwriting existing preserved artifacts", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        const context = await prepareRun(projectRoot);

        await createNativeArtifacts(projectRoot, context.artifacts.stagingDirectory, "original");

        await preserveNativeArtifacts(projectRoot, context);

        const original = await snapshotDirectory(context.artifacts.runDirectory);

        await createNativeArtifacts(projectRoot, context.artifacts.stagingDirectory, "replacement");

        await expect(preserveNativeArtifacts(projectRoot, context)).rejects.toThrow();

        expect(await snapshotDirectory(context.artifacts.runDirectory)).toEqual(original);
    });
});

test.describe("Native artifact finalization failures", () => {
    test("Reports missing required native artifacts", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        const context = await prepareRun(projectRoot);

        await expect(preserveNativeArtifacts(projectRoot, context)).rejects.toThrow();
    });

    test("Persists framework diagnostics when preservation fails", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        const context = await prepareRun(projectRoot);

        const result = await postExecution({
            context,
            operations: [
                {
                    name: "preserve-native-artifacts",
                    execute: () => preserveNativeArtifacts(projectRoot, context)
                }
            ]
        });

        expect(result.successful).toBe(false);

        expect(result.failedOperations).toEqual(["preserve-native-artifacts"]);

        expect(
            JSON.parse(
                await readFile(
                    path.join(
                        context.artifacts.stagingDirectory,
                        reportingConfig.destinations.frameworkErrors.path
                    ),
                    "utf8"
                )
            )
        ).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    runId: context.identity.runId,
                    code: "FINALIZATION_OPERATION_FAILED"
                })
            ])
        );

        expect(await readdir(context.artifacts.runDirectory)).toEqual(["framework-active.marker"]);
    });
});
