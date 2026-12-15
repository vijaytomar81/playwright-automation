import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { collectScreenshots } from "@reporting/evidence/collect-screenshots";

import type {
    EvidenceAttempt,
    ExecutionRecord,
    NativeAttachment
} from "@reporting/ingestion/native-results";

function screenshot(file: string): NativeAttachment {
    return { name: "screenshot", contentType: "image/png", path: file };
}

function attempt(retry: number, status: string, attachments: NativeAttachment[]): EvidenceAttempt {
    return { retry, status, attachments, duration: 1, startedAt: "2026-12-15T12:00:00Z" };
}

function record(status: ExecutionRecord["status"], attempts: EvidenceAttempt[]): ExecutionRecord {
    return {
        nativeId: "test-id",
        title: "Test",
        file: "test.spec.ts",
        project: "chromium",
        status,
        attempts,
        values: {}
    };
}

async function fixture() {
    const root = await mkdtemp(path.join(os.tmpdir(), "report-screenshots-"));
    const runDirectory = path.join(root, "run");
    const nativeArtifactsRoot = path.join(root, "native");
    await mkdir(runDirectory);
    await mkdir(nativeArtifactsRoot);
    return { root, runDirectory, nativeArtifactsRoot };
}

test.describe("Screenshot collection", () => {
    test("copies all attempts and links the last failed attempt after a retry", async () => {
        const f = await fixture();
        try {
            const file = path.join(f.nativeArtifactsRoot, "same.png");
            await writeFile(file, "image");
            const result = await collectScreenshots(
                [
                    record("passed", [
                        attempt(0, "failed", [screenshot(file)]),
                        attempt(1, "failed", [screenshot(file)]),
                        attempt(2, "passed", [])
                    ]),
                    record("passed", [attempt(0, "passed", [screenshot(file)])])
                ],
                f
            );
            expect(result.warnings).toEqual([]);
            expect(result.records[0].screenshots).toHaveLength(2);
            expect(result.records[0].link).toBe(result.records[0].screenshots[1].relativePath);
            expect(result.records[1].link).toBeUndefined();
            expect(
                new Set(
                    result.records.flatMap(({ screenshots }) =>
                        screenshots.map(({ relativePath }) => relativePath)
                    )
                ).size
            ).toBe(3);
            const link = result.records[0].link!;
            expect(link).toMatch(/^screenshots\/[a-z0-9-]+\.png$/);
            expect(await readFile(path.join(f.runDirectory, link), "utf8")).toBe("image");
            expect(await readFile(file, "utf8")).toBe("image");
        } finally {
            await rm(f.root, { recursive: true, force: true });
        }
    });

    test("never overwrites existing copies, including concurrent collection", async () => {
        const f = await fixture();
        try {
            const file = path.join(f.nativeArtifactsRoot, "image.png");
            await writeFile(file, "original");
            const records = [record("failed", [attempt(0, "failed", [screenshot(file)])])];
            const results = await Promise.all([
                collectScreenshots(records, f),
                collectScreenshots(records, f)
            ]);
            const links = results.map(({ records: collected }) => collected[0].link);
            expect(new Set(links).size).toBe(2);
            for (const link of links)
                expect(await readFile(path.join(f.runDirectory, link!), "utf8")).toBe("original");
        } finally {
            await rm(f.root, { recursive: true, force: true });
        }
    });

    test("shortens destination names for long paths and reports an exhausted budget", async () => {
        const f = await fixture();
        try {
            const dir = path.join(f.nativeArtifactsRoot, "x".repeat(150));
            await mkdir(dir);
            const file = path.join(dir, "y".repeat(100) + ".png");
            await writeFile(file, "long");
            const records = [record("failed", [attempt(0, "failed", [screenshot(file)])])];
            const physicalRun = await import("node:fs/promises").then(({ realpath }) =>
                realpath(f.runDirectory)
            );
            const budget = path.join(physicalRun, "screenshots", "s.png").length;
            const result = await collectScreenshots(records, { ...f, maxPathLength: budget });
            expect(result.records[0].link).toBe("screenshots/s.png");
            const exhausted = await collectScreenshots(records, {
                ...f,
                maxPathLength: budget - 1
            });
            expect(exhausted.records[0].link).toBeUndefined();
            expect(exhausted.warnings[0].code).toBe("SCREENSHOT_PATH_BUDGET_EXCEEDED");
        } finally {
            await rm(f.root, { recursive: true, force: true });
        }
    });

    test("uses preserved artifacts and does not fall back to an earlier failed screenshot", async () => {
        const f = await fixture();
        try {
            const original = path.join(f.nativeArtifactsRoot, "image.png");
            const preserved = path.join(f.root, "preserved");
            await mkdir(preserved);
            await writeFile(path.join(preserved, "image.png"), "preserved");
            const result = await collectScreenshots(
                [
                    record("failed", [
                        attempt(0, "failed", [screenshot(original)]),
                        attempt(1, "failed", [])
                    ])
                ],
                { ...f, preservedArtifactsRoot: preserved }
            );
            expect(result.records[0].screenshots).toHaveLength(1);
            expect(result.records[0].link).toBeUndefined();
            expect(
                await readFile(
                    path.join(f.runDirectory, result.records[0].screenshots[0].relativePath),
                    "utf8"
                )
            ).toBe("preserved");
        } finally {
            await rm(f.root, { recursive: true, force: true });
        }
    });

    test("supports inline screenshots and rejects paths outside the native artifacts", async () => {
        const f = await fixture();
        try {
            const outside = path.join(f.root, "outside.png");
            await writeFile(outside, "outside");
            const result = await collectScreenshots(
                [
                    record("failed", [
                        attempt(0, "failed", [
                            screenshot(outside),
                            {
                                name: "screenshot",
                                contentType: "image/png",
                                body: Buffer.from("inline").toString("base64")
                            }
                        ])
                    ])
                ],
                f
            );
            expect(result.warnings).toHaveLength(1);
            expect(result.records[0].screenshots).toHaveLength(1);
            expect(await readFile(path.join(f.runDirectory, result.records[0].link!), "utf8")).toBe(
                "inline"
            );
        } finally {
            await rm(f.root, { recursive: true, force: true });
        }
    });

    test("rejects a screenshot directory redirected outside the run", async () => {
        const f = await fixture();
        try {
            await symlink(
                f.nativeArtifactsRoot,
                path.join(f.runDirectory, "screenshots"),
                process.platform === "win32" ? "junction" : "dir"
            );
            await expect(collectScreenshots([], f)).rejects.toThrow(/screenshot directory/);
        } finally {
            await rm(f.root, { recursive: true, force: true });
        }
    });
});
