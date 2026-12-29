import { application, expect, getTestData, test } from "@framework/execution/fixtures";

// Replace this with a testCaseId from the prepared DJ JSON file.
const testCaseId = "<DJ-testCaseId>";
const selectedData = getTestData(__filename, testCaseId);

test.describe(`Customer Portal for ${testCaseId}`, () => {
    test.use({ testCaseId, browserName: selectedData.testInfo.browser });

    test("opens the Customer Portal for the selected case", async ({
        page,
        endpoints,
        testData,
        testCaseId
    }) => {
        const td = testData[testCaseId];

        await test.step("Open the configured Customer Portal", async () => {
            expect(td.testCaseId).toBe(selectedData.testCaseId);
            const response = await page.goto(endpoints.urlFor(application.CustomerPortal));
            expect(response).not.toBeNull();
            expect(response?.ok()).toBe(true);
        });
    });
});
