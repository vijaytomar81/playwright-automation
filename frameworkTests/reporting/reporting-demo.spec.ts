import { copyFile, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";
import { Workbook } from "exceljs";

import { requireRunContext } from "@framework/execution/context/context-propagation";
import { generateWorkbook } from "@reporting/excel/generate-workbook";

import { allSheetsDemoInputs, demoSheetNames } from "./fixtures/all-sheets-demo";

// Opt in explicitly because this example contains an intentional failure.
if (process.env.REPORTING_DEMO === "1") {
    test("Reports a passed test and an unmapped field", async ({}, testInfo) => {
        await testInfo.attach("evidence:DemoUnmappedField", {
            body: "Example value",
            contentType: "text/plain"
        });
        expect(1 + 1).toBe(2);
    });

    test("Generates a workbook with all eleven example sheets", async () => {
        const run = requireRunContext();
        const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "reporting-demo-"));
        try {
            const file = await generateWorkbook({
                runDirectory: temporaryDirectory,
                hierarchyValues: ["Framework"],
                ...allSheetsDemoInputs()
            });
            const destination = path.join(
                run.artifacts.runDirectory,
                `${run.identity.runId}_AllSheetsDemo.xlsx`
            );
            await copyFile(file, destination);
            const workbook = new Workbook();
            await workbook.xlsx.readFile(destination);
            expect(workbook.worksheets.map(({ name }) => name)).toEqual(demoSheetNames);
            process.stdout.write(`All-sheets example workbook: ${destination}\n`);
        } finally {
            await rm(temporaryDirectory, { recursive: true, force: true });
        }
    });

    test("Reports an intentional failure", () => {
        expect(1).toBe(2);
    });

    // eslint-disable-next-line playwright/no-skipped-test -- This example demonstrates the Skipped sheet.
    test.skip("Reports a skipped test", () => {
        expect(true).toBe(true);
    });
}
