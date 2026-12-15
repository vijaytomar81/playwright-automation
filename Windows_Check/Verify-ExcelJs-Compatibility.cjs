const assert = require("node:assert/strict");
const { mkdtemp, mkdir, readFile, rm, writeFile } = require("node:fs/promises");
const { createRequire } = require("node:module");
const os = require("node:os");
const path = require("node:path");

const ExcelJS = require("exceljs");

async function verifyExcelJs() {
    const root = path.resolve(__dirname, "..");
    const manifest = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    const excelVersion = require("exceljs/package.json").version;
    const excelRequire = createRequire(require.resolve("exceljs"));
    const overrides = manifest.overrides[`exceljs@${excelVersion}`];

    assert.equal(excelVersion, manifest.dependencies.exceljs);
    assert.ok(overrides, "ExcelJS dependency overrides are missing.");
    for (const dependency of ["unzipper", "uuid"]) {
        assert.equal(excelRequire(`${dependency}/package.json`).version, overrides[dependency]);
    }

    const directory = await mkdtemp(path.join(os.tmpdir(), "exceljs-compatibility-"));
    try {
        const screenshotDirectory = path.join(directory, "screenshots");
        await mkdir(screenshotDirectory);
        const screenshot = path.join(screenshotDirectory, "SS-123.png");
        await writeFile(
            screenshot,
            Buffer.from(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aWQAAAAASUVORK5CYII=",
                "base64"
            )
        );

        const workbookPath = path.join(directory, "Execution_Report.xlsx");
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Failed");
        sheet.getCell("A1").value = {
            text: "View Screenshot",
            hyperlink: "screenshots/SS-123.png"
        };
        sheet.getCell("B1").value = 42;
        await workbook.xlsx.writeFile(workbookPath);

        const readBack = new ExcelJS.Workbook();
        await readBack.xlsx.readFile(workbookPath);
        const result = readBack.getWorksheet("Failed");
        assert.ok(result);
        assert.deepEqual(result.getCell("A1").value, {
            text: "View Screenshot",
            hyperlink: "screenshots/SS-123.png"
        });
        assert.equal(result.getCell("B1").value, 42);
        await readFile(screenshot);
        console.log("PASS: approved ExcelJS versions and relative hyperlink round trip.");
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
}

verifyExcelJs().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
