import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";
import { Workbook } from "exceljs";

import { generateWorkbook } from "@reporting/excel/generate-workbook";
import { formatDuration } from "@reporting/utils/format-duration";

import { allSheetsDemoInputs, demoSheetNames } from "./fixtures/all-sheets-demo";

test("writes all eleven review worksheets and formats elapsed durations", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "all-sheets-test-"));
    try {
        const file = await generateWorkbook({
            runDirectory: directory,
            hierarchyValues: ["Framework"],
            ...allSheetsDemoInputs()
        });
        const workbook = new Workbook();
        await workbook.xlsx.readFile(file);
        expect(workbook.worksheets.map(({ name }) => name)).toEqual(demoSheetNames);
        expect(formatDuration(60_999)).toBe("00:01:00");
        expect(formatDuration(3_661_000)).toBe("01:01:01");
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});
