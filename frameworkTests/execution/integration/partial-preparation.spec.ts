import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

import { Workbook } from "exceljs";
import { expect, test } from "@playwright/test";
import { reportingConfig } from "@config/execution/reporting.config";

const projectRoot = path.resolve(".");
const playwrightCli = require.resolve("@playwright/test/cli");
const selectedChannels = ["CTM", "CNF", "GoCo", "MSM"] as const;

test.describe("Channel-scoped data preparation failures", () => {
    test("runs usable channels and reports failed-channel tests as skipped without stale JSON", async () => {
        test.setTimeout(180_000);
        await withAutomationProject(async (root) => {
            await prepareWorkbook(root, ["CTM"]);
            await createBusinessSpecs(root, selectedChannels);

            const staleDataPath = generatedDataPath(root, "CTM");
            const staleContents = JSON.stringify({ stale: true, channel: "CTM" });
            await mkdir(path.dirname(staleDataPath), { recursive: true });
            await writeFile(staleDataPath, staleContents, "utf8");

            const markerPath = path.join(root, "executed-channels.txt");
            const result = runBusinessExecution(root, markerPath);

            expect(result.error).toBeUndefined();
            expect(result.status, result.output).toBe(0);
            expect(result.output).toContain("runs CTM case");
            expect(result.output).toContain("skipped");

            const executedChannels = (await readFile(markerPath, "utf8"))
                .trim()
                .split(/\r?\n/)
                .sort();
            expect(executedChannels).toEqual(["CNF", "GoCo", "MSM"]);
            expect(await readFile(staleDataPath, "utf8")).toBe(staleContents);

            const nativeResults = await readFile(
                path.join(await findRunDirectory(root), reportingConfig.destinations.json.path),
                "utf8"
            );
            expect(nativeResults).toContain(
                "Data preparation failed for Allianz / AZO / Motor / CTM"
            );
            expect(nativeResults).toContain('"status": "skipped"');

            const runDirectory = await findRunDirectory(root);
            const preparation = JSON.parse(
                await readFile(
                    path.join(runDirectory, reportingConfig.destinations.dataGenerationLogs.path),
                    "utf8"
                )
            ) as {
                readonly status: string;
                readonly generatedFiles: readonly Readonly<Record<string, string>>[];
                readonly preparedFiles: readonly string[];
                readonly diagnostics: { readonly errors: readonly { readonly channel?: string }[] };
            };
            expect(preparation.status).toBe("failed");
            expect(preparation.generatedFiles.map(({ channel }) => channel).sort()).toEqual([
                "CNF",
                "GoCo",
                "MSM"
            ]);
            expect(
                preparation.preparedFiles.some((file) => file.endsWith("_CTM_TestData.json"))
            ).toBe(false);
            expect(preparation.diagnostics.errors.some(({ channel }) => channel === "CTM")).toBe(
                true
            );
            expect(
                (await readdir(path.join(root, "reports"))).filter((name) =>
                    name.startsWith("Allianz_AZO_Motor_PCW_")
                )
            ).toHaveLength(1);
        });
    });

    test("fails after discovery and skips all tests when every selected channel lacks usable data", async () => {
        test.setTimeout(180_000);
        await withAutomationProject(async (root) => {
            await prepareWorkbook(root, [...selectedChannels]);
            await createBusinessSpecs(root, selectedChannels);

            for (const channel of selectedChannels) {
                const stalePath = generatedDataPath(root, channel);
                await mkdir(path.dirname(stalePath), { recursive: true });
                await writeFile(stalePath, JSON.stringify({ stale: true, channel }), "utf8");
            }

            const markerPath = path.join(root, "executed-channels.txt");
            const result = runBusinessExecution(root, markerPath);

            expect(result.error).toBeUndefined();
            expect(result.status, result.output).toBe(1);
            expect(result.output).toContain("DATA_PREPARATION_FAILED");
            expect(result.output).toContain("skipped");
            await expect(readFile(markerPath, "utf8")).rejects.toMatchObject({ code: "ENOENT" });

            for (const channel of selectedChannels) {
                expect(await readFile(generatedDataPath(root, channel), "utf8")).toContain(
                    `"channel":"${channel}"`
                );
            }
            const nativeResults = await readFile(
                path.join(await findRunDirectory(root), reportingConfig.destinations.json.path),
                "utf8"
            );
            expect(nativeResults).toContain('"status": "skipped"');
            for (const channel of selectedChannels) {
                expect(nativeResults).toContain(
                    `Data preparation failed for Allianz / AZO / Motor / ${channel}`
                );
            }
        });
    });
});

async function withAutomationProject(execute: (root: string) => Promise<void>): Promise<void> {
    const root = await mkdtemp(path.join(os.tmpdir(), "partial-preparation-"));
    try {
        for (const directory of [
            "configLayer",
            "frameworkLayer",
            "dataLayer",
            "reportingLayer",
            "automationLayer"
        ]) {
            await cp(path.join(projectRoot, directory), path.join(root, directory), {
                recursive: true
            });
        }
        for (const file of ["package.json", "tsconfig.json", "playwright.config.ts"]) {
            await cp(path.join(projectRoot, file), path.join(root, file));
        }
        const workbookRelativePath =
            "testData/templates/formBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx";
        await mkdir(path.dirname(path.join(root, workbookRelativePath)), { recursive: true });
        await cp(
            path.join(projectRoot, workbookRelativePath),
            path.join(root, workbookRelativePath)
        );
        await symlink(
            path.join(projectRoot, "node_modules"),
            path.join(root, "node_modules"),
            process.platform === "win32" ? "junction" : "dir"
        );
        await execute(root);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
}

async function prepareWorkbook(
    root: string,
    unavailableChannels: readonly string[]
): Promise<void> {
    const workbookPath = path.join(
        root,
        "testData/templates/formBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx"
    );
    const workbook = new Workbook();
    await workbook.xlsx.readFile(workbookPath);
    for (const channel of selectedChannels) {
        const sheet = workbook.getWorksheet(channel);
        if (!sheet) continue;
        const channelRow = Array.from({ length: sheet.rowCount }, (_, index) => index + 1).find(
            (rowNumber) =>
                String(sheet.getCell(rowNumber, 2).value ?? "").trim() === "Test Info" &&
                String(sheet.getCell(rowNumber, 3).value ?? "").trim() === "Channel"
        );
        if (channelRow) {
            for (let column = 4; column <= sheet.columnCount; column += 1) {
                sheet.getCell(channelRow, column).value = channel;
            }
        }
    }
    for (const channel of unavailableChannels) {
        const sheet = workbook.getWorksheet(channel);
        expect(sheet, `Expected workbook worksheet '${channel}'`).toBeDefined();
        sheet!.name = `${channel}__INVALID`;
    }
    await workbook.xlsx.writeFile(workbookPath);
}

async function createBusinessSpecs(root: string, channels: readonly string[]): Promise<void> {
    for (const channel of channels) {
        const directory = path.join(
            root,
            "automationLayer/tests/Allianz/AZO/Motor",
            channel,
            "specDriven"
        );
        await mkdir(directory, { recursive: true });
        await writeFile(
            path.join(directory, "policy.spec.ts"),
            `import { appendFileSync } from "node:fs";
import { test } from "@framework/execution/fixtures/execution.fixture";
import { createResolvedBrowserAnnotation } from "@framework/execution/discovery/test-metadata";

test.describe("${channel} suite", { annotation: createResolvedBrowserAnnotation("chromium") }, () => {
    test("runs ${channel} case", () => {
        appendFileSync(process.env.PARTIAL_RUN_MARKER_FILE ?? "executed-channels.txt", "${channel}\\n");
    });
});
`,
            "utf8"
        );
    }
}

function generatedDataPath(root: string, channel: string): string {
    return path.join(
        root,
        "testData/generated/formBasedData/Allianz/AZO/Motor",
        `AZO_Motor_${channel}_TestData.json`
    );
}

function runBusinessExecution(root: string, markerPath: string) {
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
        "EXECUTION_MODE",
        "APPROACH",
        "GENERATE_DATA",
        "DATA_MODE",
        "REPEAT"
    ]) {
        delete environment[key];
    }
    Object.assign(environment, {
        BUSINESS: "Allianz",
        BRAND: "AZO",
        PRODUCT: "Motor",
        CHANNEL: "PCW",
        ENVIRONMENT: "TEST",
        BROWSER: "chromium",
        EXECUTION_MODE: "execution",
        APPROACH: "specDriven",
        GENERATE_DATA: "true",
        DATA_MODE: "formBasedData",
        CI: "1",
        PARTIAL_RUN_MARKER_FILE: markerPath
    });
    const result = spawnSync(
        process.execPath,
        [playwrightCli, "test", "--config=playwright.config.ts", "--workers=1"],
        {
            cwd: root,
            env: environment,
            encoding: "utf8",
            timeout: 150_000,
            maxBuffer: 10 * 1024 * 1024
        }
    );
    return { ...result, output: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
}

async function findRunDirectory(root: string): Promise<string> {
    const reportsPath = path.join(root, "reports");
    const runNames = (await readdir(reportsPath)).filter((name) =>
        name.startsWith("Allianz_AZO_Motor_PCW_")
    );
    expect(runNames).toHaveLength(1);
    return path.join(reportsPath, runNames[0]);
}
