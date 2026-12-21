import {
    chmod,
    cp,
    mkdir,
    mkdtemp,
    readdir,
    readFile,
    realpath,
    rm,
    symlink,
    writeFile
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

import { expect, test } from "@playwright/test";
import { Workbook } from "exceljs";
import { reportingConfig } from "@config/execution/reporting.config";

function isolatedEnvironment(): NodeJS.ProcessEnv {
    const environment: NodeJS.ProcessEnv = { ...process.env };
    const excluded = new Set([
        "BUSINESS",
        "BRAND",
        "PRODUCT",
        "CHANNEL",
        "ENVIRONMENT",
        "BROWSER",
        "APPROACH",
        "GENERATE_DATA",
        "DATA_MODE",
        "REPEAT",
        "PATH"
    ]);
    for (const key of Object.keys(environment)) {
        if (/^(FRAMEWORK_|PLAYWRIGHT_|ALLURE_)/i.test(key) || excluded.has(key.toUpperCase()))
            delete environment[key];
    }
    environment.PATH = "";
    environment.EXECUTION_MODE = "execution";
    environment.CI = "1";
    return environment;
}

test("connects native reporters, screenshots, Excel and preparation failures", async () => {
    test.setTimeout(210_000);
    const root = await mkdtemp(path.join(os.tmpdir(), "reporting-lifecycle-"));
    const project = process.cwd();
    try {
        for (const directory of [
            "configLayer",
            "frameworkLayer",
            "dataLayer",
            "automationLayer",
            "reportingLayer"
        ]) {
            await cp(path.join(project, directory), path.join(root, directory), {
                recursive: true
            });
        }
        for (const file of [
            "package.json",
            "tsconfig.json",
            "playwright.config.ts",
            "playwright.framework.config.ts"
        ]) {
            await cp(path.join(project, file), path.join(root, file));
        }
        const inputWorkbookPath =
            "testData/templates/formBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx";
        await mkdir(path.dirname(path.join(root, inputWorkbookPath)), { recursive: true });
        await cp(path.join(project, inputWorkbookPath), path.join(root, inputWorkbookPath));
        await symlink(
            path.join(project, "node_modules"),
            path.join(root, "node_modules"),
            process.platform === "win32" ? "junction" : "dir"
        );
        const specs = path.join(root, "frameworkTests", "smoke");
        await mkdir(specs, { recursive: true });
        const allureReportStaging = path.join(root, reportingConfig.destinations.allureReport.path);
        await mkdir(allureReportStaging, { recursive: true });
        await writeFile(path.join(allureReportStaging, "stale.html"), "previous-run");
        const sharedDataGenerationReport = path.join(
            root,
            reportingConfig.destinations.dataGenerationLogs.path
        );
        await mkdir(path.dirname(sharedDataGenerationReport), { recursive: true });
        await writeFile(sharedDataGenerationReport, "previous-data-generation-log", "utf8");
        const allureBin = path.join(root, "fake-bin");
        await mkdir(allureBin, { recursive: true });
        // The fake CLI needs platform-specific executable syntax for the same lifecycle test.
        // eslint-disable-next-line playwright/no-conditional-in-test
        if (process.platform === "win32") {
            await writeFile(
                path.join(allureBin, "allure.cmd"),
                '@echo off\r\nif not "%1"=="generate" exit /b 2\r\nif not "%3"=="--output" exit /b 3\r\nmkdir "%4" 2>nul\r\necho fresh-report>"%4\\index.html"\r\n'
            );
        } else {
            const allureCli = path.join(allureBin, "allure");
            await writeFile(
                allureCli,
                '#!/bin/sh\n[ "$1" = "generate" ] || exit 2\n[ "$3" = "--output" ] || exit 3\n/bin/mkdir -p "$4"\nprintf fresh-report > "$4/index.html"\n'
            );
            await chmod(allureCli, 0o755);
        }
        await writeFile(
            path.join(specs, "reporting.spec.ts"),
            `
import { test } from "@playwright/test";
test("passes", async ({}, info) => {
    await info.attach("evidence", { body: JSON.stringify({ Premium: 0, browser: "chromium", UnknownKey: "value" }), contentType: "application/json" });
});
test("fails", async ({}, info) => {
    await info.attach("screenshot", { body: Buffer.from("image"), contentType: "image/png" });
    throw new Error("Intentional smoke failure");
});
test.skip("skipped", async () => {});
`
        );
        const environment = isolatedEnvironment();
        function run(args: string[], extra: NodeJS.ProcessEnv = {}) {
            return spawnSync(
                process.execPath,
                [require.resolve("@playwright/test/cli"), "test", ...args],
                {
                    cwd: root,
                    env: { ...environment, ...extra },
                    encoding: "utf8",
                    timeout: 45_000
                }
            );
        }
        const execution = run(
            ["--config=playwright.framework.config.ts", "frameworkTests/smoke/reporting.spec.ts"],
            { PATH: [allureBin, process.env.PATH ?? ""].join(path.delimiter) }
        );
        expect(execution.status, execution.stderr).toBe(1);
        const reports = path.join(root, "reports");
        const runName = (await readdir(reports)).find((name) => name.startsWith("Framework_"))!;
        const runDir = path.join(reports, runName);
        const files = await readdir(runDir);
        const workbook = new Workbook();
        await workbook.xlsx.readFile(
            path.join(
                runDir,
                files.find((file) => file.endsWith(".xlsx"))!
            )
        );
        const frameworkErrorsFile = reportingConfig.destinations.frameworkErrors.path;
        const frameworkErrors = JSON.parse(
            await readFile(path.join(runDir, frameworkErrorsFile), "utf8").catch(() => "[]")
        ) as { code: string }[];
        const worksheetNames = workbook.worksheets.map(({ name }) => name);
        expect(worksheetNames).toEqual([
            "Summary",
            "All",
            "Passed",
            "Failed",
            "Skipped",
            "Missing Reporting Fields",
            ...["Framework Errors"].slice(0, Math.min(1, frameworkErrors.length))
        ]);
        const frameworkErrorsWorksheet = workbook.getWorksheet("Framework Errors");
        expect(Boolean(frameworkErrorsWorksheet)).toBe(frameworkErrors.length > 0);
        expect(frameworkErrorsWorksheet?.rowCount ?? 0).toBe(
            frameworkErrors.length + Number(Boolean(frameworkErrorsWorksheet))
        );
        const failed = workbook.getWorksheet("Failed")!;
        const headers = failed.getRow(1).values as string[];
        expect(failed.getCell(2, headers.indexOf("Screenshot")).value).toMatchObject({
            text: "View Screenshot",
            hyperlink: expect.stringMatching(/^screenshots\//)
        });
        expect(
            (await readdir(path.join(runDir, "allure-results"))).some((file) =>
                file.endsWith("-result.json")
            )
        ).toBe(true);
        const allureGenerationFailed = frameworkErrors.some(({ code }) =>
            [
                "ALLURE_CLI_UNAVAILABLE",
                "ALLURE_HTML_GENERATION_FAILED",
                "ALLURE_RESULTS_UNAVAILABLE"
            ].includes(code)
        );
        const expectedAllureContent = new Map<boolean, string>([
            [true, ""],
            [false, "fresh-report"]
        ]).get(allureGenerationFailed)!;
        expect(files.includes("allure-report")).toBe(!allureGenerationFailed);
        expect(
            await readFile(path.join(runDir, "allure-report", "index.html"), "utf8").catch(() => "")
        ).toBe(expectedAllureContent);
        expect(
            await readFile(path.join(allureReportStaging, "index.html"), "utf8").catch(() => "")
        ).toBe(expectedAllureContent);
        const warningSpec = path.join(specs, "allure-warning.spec.ts");
        await writeFile(
            warningSpec,
            'import { test } from "@playwright/test";\ntest("passes without Allure CLI", async () => {});\n'
        );
        const priorFrameworkRuns = new Set(
            (await readdir(reports)).filter((name) => name.startsWith("Framework_"))
        );
        const warningRun = run(
            [
                "--config=playwright.framework.config.ts",
                "frameworkTests/smoke/allure-warning.spec.ts"
            ],
            { PATH: "" }
        );
        expect(warningRun.status, warningRun.stderr).toBe(0);
        expect(warningRun.stderr).toContain("[FrameworkWarning]");
        const warningRunName = (await readdir(reports)).find(
            (name) => name.startsWith("Framework_") && !priorFrameworkRuns.has(name)
        )!;
        const warningRunDirectory = path.join(reports, warningRunName);
        const warningRecords = JSON.parse(
            await readFile(
                path.join(warningRunDirectory, reportingConfig.destinations.frameworkErrors.path),
                "utf8"
            )
        ) as { code: string; severity?: string }[];
        expect(warningRecords).toContainEqual(
            expect.objectContaining({ code: "ALLURE_CLI_UNAVAILABLE", severity: "warning" })
        );
        expect(await readdir(warningRunDirectory)).not.toContain("allure-report");
        expect(await readFile(path.join(allureReportStaging, "index.html"), "utf8")).toBe(
            "fresh-report"
        );

        const preparation = run(["--config=playwright.config.ts"], {
            BUSINESS: "Allianz",
            BRAND: "AZO",
            PRODUCT: "Motor",
            CHANNEL: "DJ",
            ENVIRONMENT: "DEV",
            APPROACH: "dataDriven",
            GENERATE_DATA: "true",
            PATH: ""
        });
        expect(preparation.status, preparation.stderr).toBe(1);
        const prepName = (await readdir(reports)).find((name) => name.startsWith("Allianz_"))!;
        const prepDir = path.join(reports, prepName);
        const prepFiles = await readdir(prepDir);
        expect(prepFiles).toContain("data-preparation-logs.json");
        expect(prepFiles).toContain("framework-logs.json");
        const dataGenerationReport = JSON.parse(
            await readFile(
                path.join(prepDir, reportingConfig.destinations.dataGenerationLogs.path),
                "utf8"
            )
        ) as {
            operation: string;
            status: string;
            diagnostics: { errors: { code: string }[]; warnings: { code: string }[] };
        };
        expect(dataGenerationReport).toMatchObject({
            operation: "preparation",
            status: "failed"
        });
        expect(dataGenerationReport.diagnostics.errors.map(({ code }) => code)).toContain(
            "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS"
        );
        expect(dataGenerationReport.diagnostics.warnings.map(({ code }) => code)).toContain(
            "DATA_OUTPUT_NOT_GENERATED"
        );
        expect(preparation.stdout.match(/Diagnostics report:/g)).toHaveLength(1);
        expect(preparation.stdout).not.toContain("Data generation failed\n\nSUMMARY");
        expect(preparation.stdout).toContain("No configured channel worksheet was found");
        expect(await readFile(sharedDataGenerationReport, "utf8")).toBe(
            "previous-data-generation-log"
        );
        const prepWorkbook = new Workbook();
        await prepWorkbook.xlsx.readFile(
            path.join(
                prepDir,
                prepFiles.find((file) => file.endsWith(".xlsx"))!
            )
        );
        expect(prepWorkbook.worksheets.map(({ name }) => name)).toEqual([
            "Summary",
            "Data Preparation",
            "Data Validation Errors",
            "Data Validation Warnings",
            "Framework Errors"
        ]);
        const errors = JSON.parse(
            await readFile(
                path.join(prepDir, reportingConfig.destinations.frameworkErrors.path),
                "utf8"
            )
        ) as { code: string; severity?: string }[];
        expect(errors.map(({ code }) => code)).toEqual([
            "DATA_PREPARATION_FAILED",
            "ALLURE_RESULTS_UNAVAILABLE"
        ]);
        expect(errors[1]).toMatchObject({ severity: "warning" });
        expect(preparation.stderr).toContain("[FrameworkWarning]");
        expect(errors[0]).toMatchObject({
            details: {
                diagnosticsPath: path.join(
                    await realpath(prepDir),
                    path.basename(reportingConfig.destinations.dataGenerationLogs.path)
                )
            }
        });

        const before = (await readdir(reports)).sort();
        const discovery = run(["--config=playwright.framework.config.ts", "--list"], {
            EXECUTION_MODE: "discovery"
        });
        expect(discovery.status, discovery.stderr).toBe(0);
        expect((await readdir(reports)).sort()).toEqual(before);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});
