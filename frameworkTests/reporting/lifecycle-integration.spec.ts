import {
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
    test.setTimeout(90_000);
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
        const execution = run([
            "--config=playwright.framework.config.ts",
            "frameworkTests/smoke/reporting.spec.ts"
        ]);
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
        expect(workbook.worksheets.map(({ name }) => name)).toEqual([
            "Summary",
            "All",
            "Passed",
            "Failed",
            "Skipped",
            "Missing Reporting Fields"
        ]);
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
        expect(files).not.toContain("allure-report");
        expect(files).not.toContain("framework-logs.json");

        const preparation = run(["--config=playwright.config.ts"], {
            BUSINESS: "Allianz",
            BRAND: "AZO",
            PRODUCT: "Motor",
            CHANNEL: "DJ",
            ENVIRONMENT: "DEV",
            APPROACH: "dataDriven",
            GENERATE_DATA: "true"
        });
        expect(preparation.status, preparation.stderr).toBe(1);
        const prepName = (await readdir(reports)).find((name) => name.startsWith("Allianz_"))!;
        const prepDir = path.join(reports, prepName);
        const prepFiles = await readdir(prepDir);
        expect(prepFiles).toContain("data-generation-logs.json");
        const dataGenerationReport = JSON.parse(
            await readFile(path.join(prepDir, "data-generation-logs.json"), "utf8")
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
        expect(
            await readFile(
                path.join(root, reportingConfig.destinations.dataGenerationLogs.path),
                "utf8"
            )
        ).toBe(await readFile(path.join(prepDir, "data-generation-logs.json"), "utf8"));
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
            await readFile(path.join(prepDir, "framework-logs.json"), "utf8")
        ) as { code: string }[];
        expect(errors.map(({ code }) => code)).toEqual(["DATA_PREPARATION_FAILED"]);
        expect(errors[0]).toMatchObject({
            details: {
                diagnosticsPath: path.join(await realpath(prepDir), "data-generation-logs.json")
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
