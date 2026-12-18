import path from "node:path";

import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";

import { reportingConfig } from "@config/execution/reporting.config";
import { createRunContext } from "@framework/execution/context/run-context";
import { preExecution } from "@framework/execution/lifecycle/pre-execution";
import { frameworkRequirements } from "@framework/execution/parameters/parameter-resolver";
import { publishDefaultReports } from "@reporting/finalization/publish-default-reports";

async function createRun(projectRoot: string, marker: string) {
    const candidate = createRunContext({
        projectRoot,
        identity: {
            runId: `Framework_${Date.now()}_${marker}`,
            startedAt: new Date().toISOString()
        },
        operationScope: "framework",
        inputs: { explicit: {}, environment: {} },
        requirements: frameworkRequirements
    });
    const context = preExecution({
        projectRoot,
        context: candidate,
        requirements: frameworkRequirements
    });
    await mkdir(context.artifacts.playwrightReport, { recursive: true });
    await mkdir(context.artifacts.testResults, { recursive: true });
    await writeFile(context.artifacts.nativeJson, JSON.stringify({ marker }), "utf8");
    await writeFile(context.artifacts.nativeJunit, `<testsuites name="${marker}"/>`, "utf8");
    await writeFile(
        path.join(context.artifacts.playwrightReport, "index.html"),
        `<html>${marker}</html>`,
        "utf8"
    );
    return context;
}

test.describe("Run-specific native reports and default publishing", () => {
    test("Publishes JSON, JUnit and Playwright HTML to configured root destinations", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");
        await mkdir(projectRoot, { recursive: true });
        const context = await createRun(projectRoot, "first-run");

        await publishDefaultReports({ projectRoot, context, includeAllure: false });

        expect(JSON.parse(await readFile(path.join(projectRoot, "results.json"), "utf8"))).toEqual({
            marker: "first-run"
        });
        expect(await readFile(path.join(projectRoot, "results.xml"), "utf8")).toContain(
            "first-run"
        );
        expect(
            await readFile(path.join(projectRoot, "playwright-report", "index.html"), "utf8")
        ).toContain("first-run");
        expect((await stat(context.artifacts.runDirectory)).isDirectory()).toBe(true);
    });

    test("Keeps each run archive and publishes the latest publisher at root", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");
        await mkdir(projectRoot, { recursive: true });
        const first = await createRun(projectRoot, "first-run");
        const second = await createRun(projectRoot, "second-run");

        await publishDefaultReports({ projectRoot, context: first, includeAllure: false });
        await publishDefaultReports({ projectRoot, context: second, includeAllure: false });

        expect(JSON.parse(await readFile(first.artifacts.nativeJson, "utf8"))).toEqual({
            marker: "first-run"
        });
        expect(JSON.parse(await readFile(second.artifacts.nativeJson, "utf8"))).toEqual({
            marker: "second-run"
        });
        expect(JSON.parse(await readFile(path.join(projectRoot, "results.json"), "utf8"))).toEqual({
            marker: "second-run"
        });
        expect(
            await readFile(path.join(projectRoot, "playwright-report", "index.html"), "utf8")
        ).toContain("second-run");
    });

    test("Publishes Allure HTML only when the run has a generated report", async ({}, testInfo) => {
        const projectRoot = testInfo.outputPath("project");
        await mkdir(projectRoot, { recursive: true });
        const context = await createRun(projectRoot, "allure-run");
        await mkdir(context.artifacts.allureReport, { recursive: true });
        await writeFile(path.join(context.artifacts.allureReport, "index.html"), "allure", "utf8");

        await publishDefaultReports({ projectRoot, context, includeAllure: true });

        expect(await readFile(path.join(projectRoot, "allure-report", "index.html"), "utf8")).toBe(
            "allure"
        );
        expect(reportingConfig.destinations.json.path).toBe("results.json");
        expect(reportingConfig.destinations.junit.path).toBe("results.xml");
    });
});
