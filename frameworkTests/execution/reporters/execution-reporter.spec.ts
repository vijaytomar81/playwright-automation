import path from "node:path";

import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";

import { test, expect } from "@playwright/test";

import type { FullConfig, FullResult, Suite, TestCase } from "@playwright/test/reporter";

import { reportingConfig } from "@config/execution/reporting.config";

import ExecutionReporter from "@framework/execution/reporters/execution.reporter";
import {
    resolveArtifactPaths,
    resolveProjectDestination
} from "@framework/execution/artifacts/artifact-paths";

import { initializeConfiguration } from "@framework/execution/lifecycle/initialize-execution";
import { prepareRunWorkspace } from "@framework/execution/lifecycle/prepare-run-workspace";

import { frameworkRequirements } from "@framework/execution/parameters/parameter-resolver";

import {
    clearConfigurationContext,
    clearRunContext,
    publishConfigurationContext,
    publishRunContext,
    readConfigurationContext,
    readRunContext,
    requireRunContext
} from "@framework/execution/context/context-propagation";

const successfulResult: FullResult = {
    status: "passed",
    startTime: new Date("2026-12-09T12:00:00Z"),
    duration: 100
};

const interruptedResult: FullResult = {
    status: "interrupted",
    startTime: new Date("2026-12-09T12:00:00Z"),
    duration: 100
};

function runDirectory(projectRoot: string, runId: string): string {
    return resolveArtifactPaths({ projectRoot, runId }).runDirectory;
}

function configure(mode: "execution" | "discovery") {
    return initializeConfiguration({
        operationScope: "framework",
        explicit: { mode },
        environment: process.env,
        requirements: frameworkRequirements
    });
}

function nativeConfig(projectRoot: string, runId?: string): FullConfig {
    const outputDirectory = resolveProjectDestination(
        runId ? runDirectory(projectRoot, runId) : projectRoot,
        reportingConfig.destinations.artifacts.path,
        "testResultsRun"
    );
    return {
        configFile: path.join(projectRoot, "playwright.framework.config.ts"),
        projects: [
            {
                name: "execution",
                outputDir: outputDirectory
            }
        ]
    } as FullConfig;
}

function nativeTest(projectRoot: string): TestCase {
    const fields: Pick<
        TestCase,
        | "id"
        | "title"
        | "titlePath"
        | "location"
        | "annotations"
        | "expectedStatus"
        | "repeatEachIndex"
        | "results"
        | "outcome"
    > = {
        id: "native-001",
        title: "Framework verification",
        titlePath: () => ["execution", "Framework verification"],
        location: {
            file: path.join(projectRoot, "frameworkTests/example.spec.ts"),
            line: 10,
            column: 5
        },
        annotations: [],
        expectedStatus: "passed",
        repeatEachIndex: 0,
        results: [],
        outcome: () => "skipped"
    };

    return fields as TestCase;
}

function nativeSuite(tests: TestCase[]): Suite {
    const fields: Pick<Suite, "allTests"> = {
        allTests: () => tests
    };

    return fields as Suite;
}

async function reportDirectory(projectRoot: string): Promise<string> {
    const reportsRoot = path.join(projectRoot, "reports");
    const directories = await readdir(reportsRoot);

    expect(directories).toHaveLength(1);

    return path.join(reportsRoot, directories[0]);
}

async function prepareNativeArtifacts(projectRoot: string, runId: string): Promise<void> {
    const reporting = reportingConfig.destinations;
    const run = runDirectory(projectRoot, runId);

    await mkdir(path.join(run, reporting.html.path), {
        recursive: true
    });

    await mkdir(path.join(run, reporting.artifacts.path), {
        recursive: true
    });

    await writeFile(
        path.join(run, reporting.html.path, "index.html"),
        "<html>Native report</html>",
        "utf8"
    );

    await writeFile(
        path.join(run, reporting.json.path),
        JSON.stringify({
            suites: [],
            errors: [],
            stats: { startTime: successfulResult.startTime.toISOString(), duration: 100 }
        }),
        "utf8"
    );

    await writeFile(path.join(run, reporting.junit.path), "<testsuites/>", "utf8");
}

function prepareExecution(projectRoot: string): ReturnType<typeof prepareRunWorkspace> {
    const configuration = configure("execution");
    return prepareRunWorkspace(projectRoot, configuration, {});
}

test.describe("Native execution reporter lifecycle", () => {
    let savedConfiguration: ReturnType<typeof readConfigurationContext>;
    let savedRun: ReturnType<typeof readRunContext>;

    test.beforeEach(() => {
        savedConfiguration = readConfigurationContext();
        savedRun = readRunContext();

        clearConfigurationContext();
        clearRunContext();
    });

    test.afterEach(() => {
        clearConfigurationContext();
        clearRunContext();

        if (savedConfiguration !== undefined) {
            publishConfigurationContext(savedConfiguration);
        }

        if (savedRun !== undefined) {
            publishRunContext(savedRun);
        }
    });

    test("Does not create discovery artifacts or publish run context", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        configure("discovery");

        const reporter = new ExecutionReporter();

        reporter.onBegin(nativeConfig(projectRoot), nativeSuite([nativeTest(projectRoot)]));

        expect(readRunContext()).toBeUndefined();

        expect(await reporter.onEnd(successfulResult)).toBeUndefined();

        await expect(stat(path.join(projectRoot, "reports"))).rejects.toMatchObject({
            code: "ENOENT"
        });

        await reporter.onExit();
    });

    test("Permits empty discovery without execution artifacts", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        configure("discovery");

        const reporter = new ExecutionReporter();

        reporter.onBegin(nativeConfig(projectRoot), nativeSuite([]));

        expect(await reporter.onEnd(successfulResult)).toBeUndefined();

        await expect(stat(path.join(projectRoot, "reports"))).rejects.toMatchObject({
            code: "ENOENT"
        });

        expect(readRunContext()).toBeUndefined();

        await reporter.onExit();
    });

    test("Publishes execution context after successful preparation", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        const identity = prepareExecution(projectRoot);
        const reporter = new ExecutionReporter({ identity });

        reporter.onBegin(
            nativeConfig(projectRoot, identity.runId),
            nativeSuite([nativeTest(projectRoot)])
        );

        const context = requireRunContext();

        expect((await stat(context.artifacts.runDirectory)).isDirectory()).toBe(true);

        expect(await readdir(context.artifacts.runDirectory)).toEqual(["framework-active.marker"]);

        await reporter.onExit();

        expect(readRunContext()).toBeUndefined();
    });

    test("Rejects execution without eligible tests", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        const identity = prepareExecution(projectRoot);
        const reporter = new ExecutionReporter({ identity });
        await prepareNativeArtifacts(projectRoot, identity.runId);

        reporter.onBegin(nativeConfig(projectRoot, identity.runId), nativeSuite([]));

        expect(readRunContext()).toBeUndefined();

        expect(await reporter.onEnd(successfulResult)).toEqual({ status: "failed" });

        expect(
            JSON.parse(
                await readFile(
                    path.join(
                        await reportDirectory(projectRoot),
                        reportingConfig.destinations.frameworkErrors.path
                    ),
                    "utf8"
                )
            )
        ).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    code: "NO_EXECUTABLE_TESTS"
                })
            ])
        );

        await reporter.onExit();
    });

    test("Rejects execution when all native tests are skipped", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        const identity = prepareExecution(projectRoot);
        const reporter = new ExecutionReporter({ identity });

        await prepareNativeArtifacts(projectRoot, identity.runId);

        const skippedTest = nativeTest(projectRoot);
        skippedTest.expectedStatus = "skipped";

        reporter.onBegin(nativeConfig(projectRoot, identity.runId), nativeSuite([skippedTest]));

        expect(readRunContext()).toBeUndefined();

        expect(await reporter.onEnd(successfulResult)).toEqual({
            status: "failed"
        });

        expect(
            JSON.parse(
                await readFile(
                    path.join(
                        await reportDirectory(projectRoot),
                        reportingConfig.destinations.frameworkErrors.path
                    ),
                    "utf8"
                )
            )
        ).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    code: "NO_EXECUTABLE_TESTS"
                })
            ])
        );

        expect(
            await readdir(
                path.join(
                    await reportDirectory(projectRoot),
                    path.dirname(reportingConfig.destinations.frameworkErrors.path)
                )
            )
        ).toContain(path.basename(reportingConfig.destinations.frameworkErrors.path));

        await reporter.onExit();
    });

    test("Preserves only applicable native artifacts after successful execution", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        const identity = prepareExecution(projectRoot);
        const reporter = new ExecutionReporter({ identity });

        reporter.onBegin(
            nativeConfig(projectRoot, identity.runId),
            nativeSuite([nativeTest(projectRoot)])
        );

        await prepareNativeArtifacts(projectRoot, identity.runId);

        expect(await reporter.onEnd(successfulResult)).toBeUndefined();

        const directory = await reportDirectory(projectRoot);

        expect(
            await readFile(path.join(directory, reportingConfig.destinations.json.path), "utf8")
        ).toContain('"suites":[]');

        const files = await readdir(directory);
        expect(files.filter((file) => file.endsWith(".xlsx"))).toHaveLength(1);
        expect(files.filter((file) => !file.endsWith(".xlsx")).sort()).toEqual(
            [
                reportingConfig.destinations.html.path,
                reportingConfig.destinations.artifacts.path,
                reportingConfig.destinations.json.path,
                reportingConfig.destinations.junit.path,
                reportingConfig.destinations.emailBody.path,
                "screenshots",
                "framework-active.marker"
            ].sort()
        );

        await reporter.onExit();
    });

    test("Reports finalization failure without replacing native outcome", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");

        await mkdir(projectRoot, { recursive: true });

        const identity = prepareExecution(projectRoot);
        const reporter = new ExecutionReporter({ identity });

        reporter.onBegin(
            nativeConfig(projectRoot, identity.runId),
            nativeSuite([nativeTest(projectRoot)])
        );
        await prepareNativeArtifacts(projectRoot, identity.runId);
        await mkdir(path.join(projectRoot, reportingConfig.destinations.json.path));

        expect(await reporter.onEnd(successfulResult)).toEqual({ status: "failed" });

        const directory = await reportDirectory(projectRoot);

        expect(
            JSON.parse(
                await readFile(
                    path.join(directory, reportingConfig.destinations.frameworkErrors.path),
                    "utf8"
                )
            )
        ).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    code: "FINALIZATION_OPERATION_FAILED"
                })
            ])
        );

        expect(successfulResult.status).toBe("passed");

        await reporter.onExit();
    });

    test("Keeps interrupted run reports private instead of replacing project-root reports", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");
        await mkdir(projectRoot, { recursive: true });
        const identity = prepareExecution(projectRoot);
        const reporter = new ExecutionReporter({ identity });
        reporter.onBegin(
            nativeConfig(projectRoot, identity.runId),
            nativeSuite([nativeTest(projectRoot)])
        );
        await prepareNativeArtifacts(projectRoot, identity.runId);

        expect(await reporter.onEnd(interruptedResult)).toBeUndefined();
        await expect(stat(path.join(projectRoot, "results.json"))).rejects.toMatchObject({
            code: "ENOENT"
        });
        await expect(stat(path.join(projectRoot, "playwright-report"))).rejects.toMatchObject({
            code: "ENOENT"
        });

        await reporter.onExit();
    });
});
