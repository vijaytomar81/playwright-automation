import { spawn } from "node:child_process";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

import { expect, test } from "@playwright/test";
import { reportingConfig } from "@config/execution/reporting.config";

// The subprocess harness must inspect exit codes and skip unrelated run folders.
/* eslint playwright/no-conditional-in-test: off */

const projectRoot = path.resolve(".");
const playwrightCli = require.resolve("@playwright/test/cli");
const selectedTestTitle = "Resolves the authoritative reports root";

test("isolates two overlapping Playwright runs in the same project", async () => {
    test.setTimeout(60_000);

    const environment = { ...process.env };
    for (const key of Object.keys(environment)) {
        if (/^(FRAMEWORK_|PLAYWRIGHT_|ALLURE_)/i.test(key)) delete environment[key];
    }
    for (const key of [
        "BUSINESS",
        "BRAND",
        "PRODUCT",
        "CHANNEL",
        "ENVIRONMENT",
        "BROWSER",
        "APPROACH",
        "GENERATE_DATA",
        "DATA_MODE",
        "REPEAT"
    ]) {
        delete environment[key];
    }
    environment.EXECUTION_MODE = "execution";
    const reportsRoot = path.join(projectRoot, reportingConfig.reportRoot);
    const existingRunNames = new Set(await readdir(reportsRoot));

    const executeRun = (): Promise<{
        readonly code: number | null;
        readonly output: string;
    }> =>
        new Promise((resolve, reject) => {
            const child = spawn(
                process.execPath,
                [
                    playwrightCli,
                    "test",
                    "--config=playwright.framework.config.ts",
                    "frameworkTests/execution/artifacts/artifact-paths.spec.ts",
                    `--grep=${selectedTestTitle}`,
                    "--workers=1"
                ],
                { cwd: projectRoot, env: environment }
            );
            let output = "";
            child.stdout.setEncoding("utf8").on("data", (chunk: string) => (output += chunk));
            child.stderr.setEncoding("utf8").on("data", (chunk: string) => (output += chunk));
            child.once("error", reject);
            child.once("close", (code) => resolve({ code, output }));
        });

    const results = await Promise.all([executeRun(), executeRun()]);
    expect(
        results.map(({ code }) => code),
        results.map(({ output }) => output).join("\n")
    ).toEqual([0, 0]);

    const matchingRuns: string[] = [];
    for (const name of await readdir(reportsRoot)) {
        if (existingRunNames.has(name)) continue;
        const runDirectory = path.join(reportsRoot, name);
        try {
            if (!(await stat(runDirectory)).isDirectory()) continue;
            const resultsPath = path.join(runDirectory, reportingConfig.destinations.json.path);
            const contents = await readFile(resultsPath, "utf8");
            if (contents.includes(selectedTestTitle)) matchingRuns.push(runDirectory);
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") continue;
            throw cause;
        }
    }

    expect(matchingRuns).toHaveLength(2);
    expect(new Set(matchingRuns).size).toBe(2);
    for (const runDirectory of matchingRuns) {
        const artifactStats = await stat(
            path.join(runDirectory, reportingConfig.destinations.artifacts.path)
        );
        expect(artifactStats.isDirectory()).toBe(true);
        expect(
            await readFile(path.join(runDirectory, reportingConfig.destinations.json.path), "utf8")
        ).toContain(selectedTestTitle);
        const emailBody = await readFile(
            path.join(runDirectory, reportingConfig.destinations.emailBody.path),
            "utf8"
        );
        expect(emailBody).toContain("<!doctype html>");
        expect(emailBody).toContain(path.basename(runDirectory));
    }

    expect(await readFile(path.join(projectRoot, "results.json"), "utf8")).toContain(
        selectedTestTitle
    );
    expect(await readFile(path.join(projectRoot, "results.xml"), "utf8")).toContain(
        selectedTestTitle
    );
    expect((await stat(path.join(projectRoot, "playwright-report", "index.html"))).isFile()).toBe(
        true
    );
});
