import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";
import { reportingConfig } from "@config/execution/reporting.config";

const projectRoot = path.resolve(".");

test.describe("data generation CLI", () => {
    for (const argument of ["help", "--help", "-h"]) {
        test(`prints usage for '${argument}' without generating data`, () => {
            const environment = { ...process.env };
            delete environment.NO_COLOR;
            delete environment.FORCE_COLOR;
            const result = spawnSync(
                process.execPath,
                [
                    "-r",
                    path.join(projectRoot, "node_modules/ts-node/register"),
                    "-r",
                    path.join(projectRoot, "node_modules/tsconfig-paths/register"),
                    "dataLayer/cli/generate-data-json.ts",
                    argument
                ],
                {
                    cwd: projectRoot,
                    env: environment,
                    encoding: "utf8",
                    timeout: 15000
                }
            );

            expect(result.error).toBeUndefined();
            expect(result.status).toBe(0);
            expect(result.stdout).toContain("Usage: npm run data:generate -- business=<Business>");
            expect(result.stdout).toContain("dataMode=<formBasedData|toolBasedData>");
            expect(result.stdout).not.toContain("Diagnostics report:");
            expect(result.stderr).toBe("");
        });
    }

    test("writes one stable root diagnostics file by default", () => {
        const root = mkdtempSync(path.join(tmpdir(), "data-generation-cli-default-"));
        const outputPath = path.join(root, "generated");
        const workbookPath = path.join(
            projectRoot,
            "testData/templates/formBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx"
        );
        const environment: NodeJS.ProcessEnv = {
            ...process.env,
            TS_NODE_PROJECT: path.join(projectRoot, "tsconfig.json")
        };
        delete environment.FRAMEWORK_DATA_GENERATION_REPORT_PATH;
        delete environment.NO_COLOR;
        delete environment.FORCE_COLOR;

        try {
            const result = spawnSync(
                process.execPath,
                [
                    "-r",
                    path.join(projectRoot, "node_modules/ts-node/register"),
                    "-r",
                    path.join(projectRoot, "node_modules/tsconfig-paths/register"),
                    path.join(projectRoot, "dataLayer/cli/generate-data-json.ts"),
                    "business=Allianz",
                    "brand=AZO",
                    "product=Motor",
                    "channel=DJ",
                    "dataMode=formBasedData",
                    `workbook=${workbookPath}`,
                    `output=${outputPath}`
                ],
                {
                    cwd: root,
                    env: environment,
                    encoding: "utf8",
                    timeout: 15000
                }
            );

            expect(result.error).toBeUndefined();
            expect([0, 1], result.stdout + result.stderr).toContain(result.status);
            expect(
                existsSync(path.join(root, reportingConfig.destinations.dataGenerationLogs.path))
            ).toBe(true);
            expect(result.stdout).toContain(
                `Diagnostics report: ${reportingConfig.destinations.dataGenerationLogs.path}`
            );
            expect(existsSync(path.join(root, "reports", "data-preparation"))).toBe(false);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    test("supports an explicit stable diagnostics path for execution", () => {
        const root = mkdtempSync(path.join(tmpdir(), "data-generation-cli-"));
        const reportPath = path.join(root, "data-generation-logs.json");
        const outputPath = path.join(root, "generated");
        const workbookPath = path.join(
            projectRoot,
            "testData/templates/formBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx"
        );
        const environment: NodeJS.ProcessEnv = {
            ...process.env,
            FRAMEWORK_DATA_GENERATION_REPORT_PATH: reportPath
        };
        delete environment.NO_COLOR;
        delete environment.FORCE_COLOR;

        try {
            const result = spawnSync(
                process.execPath,
                [
                    "-r",
                    "ts-node/register",
                    "-r",
                    "tsconfig-paths/register",
                    "dataLayer/cli/generate-data-json.ts",
                    "business=Allianz",
                    "brand=AZO",
                    "product=Motor",
                    "channel=DJ",
                    "dataMode=formBasedData",
                    `workbook=${workbookPath}`,
                    `output=${outputPath}`
                ],
                {
                    cwd: projectRoot,
                    env: environment,
                    encoding: "utf8",
                    timeout: 15000
                }
            );

            expect(result.error).toBeUndefined();
            expect([0, 1], result.stdout + result.stderr).toContain(result.status);
            expect(existsSync(reportPath)).toBe(true);
            const report = JSON.parse(readFileSync(reportPath, "utf8")) as {
                operation: string;
                status: string;
                diagnostics: { errors: readonly unknown[]; warnings: readonly unknown[] };
            };
            expect(report.operation).toBe("generation");
            expect(["completed", "completed_with_warnings", "failed"]).toContain(report.status);
            expect(Array.isArray(report.diagnostics.errors)).toBe(true);
            expect(Array.isArray(report.diagnostics.warnings)).toBe(true);
            expect(existsSync(path.join(root, "reports", "data-preparation"))).toBe(false);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });
});
