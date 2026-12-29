import {
    attachInTestReport,
    expect,
    getTestData,
    test
} from "@framework/execution/fixtures";

const testData = getTestData(__filename);

for (const [testCaseId, selectedData] of Object.entries(testData)) {
    test.describe(`DJ case ${testCaseId}`, () => {
        test.use({ testCaseId, browserName: selectedData.testInfo.browser });

        test("Consumes DJ data case", async ({ testData, testCaseId }, testInfo) => {
            const td = testData[testCaseId];

            await test.step("Read the Data Layer case", async () => {
                expect(td.testCaseId).toBe(selectedData.testCaseId);
                await attachInTestReport(testInfo, { testCaseId: td.testCaseId });
            });
        });
    });
}
