import {
    attachReportingField,
    expect,
    getTestData,
    test
} from "@framework/execution/fixtures";

// Replace this with a testCaseId from the prepared DJ JSON file.
const testCaseId = "<DJ-testCaseId>";
const testData = getTestData(__filename, testCaseId);

test.describe(`DJ case ${testCaseId}`, () => {
    test.use({ testCaseId, browserName: testData.testInfo.browser });

    test("Consumes selected DJ data case", async ({ testData, testCaseId }, testInfo) => {
        const td = testData[testCaseId];

        await test.step("Read the selected Data Layer case", async () => {
            expect(td.testCaseId).toBe(testData.testCaseId);
            await attachReportingField(testInfo, "testCaseId", td.testCaseId);
        });
    });
});
