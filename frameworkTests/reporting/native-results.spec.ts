import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

import { expect, test } from "@playwright/test";

import { FrameworkError } from "@framework/execution/errors/framework-error";
import { parseNativeResults, readNativeResults } from "@reporting/ingestion/native-results";
import {
    readFrameworkDiagnostics,
    readPreparationDiagnostics,
    readPreparationFailureDiagnostics
} from "@reporting/ingestion/execution-diagnostics";

function encoded(value: unknown): string {
    return Buffer.from(JSON.stringify(value)).toString("base64");
}

function attempt(retry: number, status: string, attachments: unknown[] = []) {
    return {
        retry,
        status,
        duration: 12,
        startTime: "2026-12-15T12:00:00.000Z",
        workerIndex: 1,
        attachments
    };
}

function report(results: unknown[], status = "expected") {
    return {
        suites: [
            {
                specs: [
                    {
                        id: "native-id",
                        title: "Example test",
                        file: "example.spec.ts",
                        tests: [{ projectName: "chromium", status, results }]
                    }
                ]
            }
        ],
        errors: [],
        stats: { startTime: "2026-12-15T12:00:00.000Z", duration: 24 }
    };
}

test.describe("Native results ingestion", () => {
    test("tracks schema presence and unmapped values across attempts and nested suites", () => {
        const input = report(
            [
                attempt(0, "failed", [
                    {
                        name: "evidence",
                        contentType: "application/json",
                        body: encoded({ Premium: 0, Extra: false })
                    },
                    { name: "screenshot", contentType: "image/png", path: "/tmp/failed.png" }
                ]),
                attempt(1, "passed", [
                    {
                        name: "evidence:Extra",
                        contentType: "application/json",
                        body: encoded(false)
                    }
                ])
            ],
            "flaky"
        );
        const parsed = parseNativeResults({
            ...input,
            suites: [{ specs: [], suites: input.suites }]
        });
        expect(parsed.records[0].status).toBe("passed");
        expect(parsed.records[0].values).toMatchObject({
            Premium: 0,
            screenshot: "/tmp/failed.png",
            retry: 1
        });
        expect(parsed.presentFields).toContain("Premium");
        expect(parsed.presentFields).not.toContain("VRN");
        expect(parsed.missingFields).toEqual([
            { field: "Extra", value: false, affectedTests: ["native-id"], occurrences: 2 }
        ]);
    });

    test("does not include screenshots for a pass without a retry", () => {
        const parsed = parseNativeResults(
            report([
                attempt(0, "passed", [
                    { name: "screenshot", contentType: "image/png", path: "/tmp/pass.png" }
                ])
            ])
        );
        expect(parsed.presentFields).not.toContain("screenshot");
        expect(parsed.records[0].values).not.toHaveProperty("screenshot");
    });

    test("handles skipped, failed and malformed reports", () => {
        expect(parseNativeResults(report([], "skipped")).records[0].status).toBe("skipped");
        expect(
            parseNativeResults(report([attempt(0, "timedOut")], "unexpected")).records[0].status
        ).toBe("failed");
        expect(() => parseNativeResults({ suites: "invalid" })).toThrow(
            /native Playwright results/
        );
        const parsed = parseNativeResults(
            report([
                attempt(0, "passed", [
                    {
                        name: "evidence",
                        contentType: "application/json",
                        body: Buffer.from("{").toString("base64")
                    }
                ])
            ])
        );
        expect(parsed.warnings).toHaveLength(1);
    });

    test("reads a real Playwright JSON report", async () => {
        test.setTimeout(60_000);
        const dir = await mkdtemp(path.join(os.tmpdir(), "reporting-native-"));
        try {
            const playwright = require.resolve("@playwright/test");
            await writeFile(
                path.join(dir, "playwright.config.cjs"),
                `module.exports = { testDir: __dirname, outputDir: ${JSON.stringify(path.join(dir, "test-results"))}, retries: 1, workers: 1, reporter: [["json", { outputFile: ${JSON.stringify(path.join(dir, "results.json"))} }]] };`
            );
            await writeFile(
                path.join(dir, "native.spec.cjs"),
                `
const { test } = require(${JSON.stringify(playwright)});
test("flaky", async ({}, info) => {
    await info.attach("evidence", { body: JSON.stringify({ Premium: 0, NewField: "x" }), contentType: "application/json" });
    const fs = require("node:fs/promises");
    const file = info.outputPath("vrn.txt");
    await fs.writeFile(file, "AB12 CDE");
    await info.attach("evidence:VRN", { path: file, contentType: "text/plain" });
    if (info.retry === 0) throw new Error("first attempt");
});
test.skip("skipped", async () => {});
`
            );
            const run = spawnSync(
                process.execPath,
                [
                    require.resolve("@playwright/test/cli"),
                    "test",
                    "--config",
                    path.join(dir, "playwright.config.cjs")
                ],
                { encoding: "utf8", timeout: 45_000, env: { ...process.env, FORCE_COLOR: "0" } }
            );
            expect(run.status, run.stderr).toBe(0);
            const parsed = await readNativeResults(path.join(dir, "results.json"), {
                attachmentRoot: path.join(dir, "test-results")
            });
            expect(parsed.records.map(({ status }) => status)).toEqual(["passed", "skipped"]);
            expect(parsed.records[0].attempts).toHaveLength(2);
            expect(parsed.presentFields).toContain("Premium");
            expect(parsed.records[0].values.VRN).toBe("AB12 CDE");
            expect(parsed.missingFields[0]).toMatchObject({
                field: "NewField",
                value: "x",
                occurrences: 2
            });
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    });
});

test("reads explicit preparation and run-scoped framework diagnostics", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "reporting-diagnostics-"));
    try {
        const preparation = path.join(dir, "preparation.json");
        const framework = path.join(dir, "framework.json");
        const diagnostic = {
            version: 1,
            operation: "preparation",
            status: "failed",
            createdAt: "2026-12-15T12:00:00Z",
            selection: { product: "Motor" },
            summary: { errorCount: 1 },
            diagnostics: {
                errors: [
                    {
                        code: "MISSING",
                        severity: "error",
                        category: "workbook-structure",
                        message: "Missing workbook"
                    }
                ],
                warnings: []
            }
        };
        await writeFile(preparation, JSON.stringify(diagnostic));
        await writeFile(
            framework,
            JSON.stringify(
                ["run-a", "run-b"].map((runId) => ({
                    runId,
                    createdAt: "2026-12-15T12:00:00Z",
                    category: "initialization",
                    code: "FAIL",
                    message: "Failed",
                    details: {}
                }))
            )
        );
        expect((await readPreparationDiagnostics(preparation)).diagnostics.errors).toHaveLength(1);
        const failure = new FrameworkError({
            category: "initialization",
            code: "DATA_PREPARATION_FAILED",
            message: "Preparation failed",
            details: { diagnosticsPath: preparation }
        });
        expect((await readPreparationFailureDiagnostics(failure))?.status).toBe("failed");
        expect(
            await readPreparationFailureDiagnostics(new Error("Standalone failure"))
        ).toBeUndefined();
        expect(await readFrameworkDiagnostics(framework, "run-a")).toHaveLength(1);
        await writeFile(preparation, JSON.stringify({ ...diagnostic, operation: "generation" }));
        await expect(readPreparationDiagnostics(preparation)).rejects.toThrow(/invalid structure/);
        expect(await readFile(framework, "utf8")).toContain("run-b");
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});
