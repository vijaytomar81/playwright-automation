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
        expect(formatDuration(60_999, "hh:mm:ss.SSS")).toBe("00:01:00.999");
        expect(formatDuration(3_661_000, "hh:mm:ss")).toBe("01:01:01");
        expect(formatDuration(3_661_123, "mm:ss")).toBe("61:01");
        expect(formatDuration(3_661_123, "hh:mm")).toBe("01:01");
        expect(formatDuration(3_661_123, "ss.SSS")).toBe("3661.123");
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});
