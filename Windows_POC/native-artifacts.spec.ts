import { expect } from "@playwright/test";
import { test as base } from "./browser.fixture";
import { resolveBrowser } from "./browser-resolution";

const browserTests = {
    chromium: base.extend<{}, {}>({
        browserName: "chromium"
    }),
    firefox: base.extend<{}, {}>({
        browserName: "firefox"
    }),
    webkit: base.extend<{}, {}>({
        browserName: "webkit"
    })
};

const testCases = [
    {
        id: "ARTIFACT-001",
        override: undefined,
        intentionalFailure: false
    },
    {
        id: "ARTIFACT-002",
        override: "firefox" as const,
        intentionalFailure: false
    },
    {
        id: "ARTIFACT-003",
        override: "webkit" as const,
        intentionalFailure: false
    },
    {
        id: "ARTIFACT-004",
        override: undefined,
        intentionalFailure: true
    }
];

for (const testCase of testCases) {
    const expectedBrowser = resolveBrowser(testCase.override);
    const test = browserTests[expectedBrowser];

    test(testCase.id, async ({
        browser,
        browserName,
        context,
        page
    }, testInfo) => {
        const actualBrowser = browser.browserType().name();

        expect(browserName).toBe(expectedBrowser);
        expect(actualBrowser).toBe(expectedBrowser);
        expect(context.browser()).toBe(browser);
        expect(page.context()).toBe(context);

        await page.setContent(`
            <html>
                <head>
                    <title>${testCase.id}</title>
                </head>
                <body>
                    <h1>${testCase.id}</h1>
                    <p>Browser: ${actualBrowser}</p>
                </body>
            </html>
        `);

        await expect(page.locator("h1")).toHaveText(testCase.id);

        await testInfo.attach("execution-evidence", {
            body: JSON.stringify({
                testId: testCase.id,
                expectedBrowser,
                actualBrowser,
                project: testInfo.project.name,
                workerIndex: testInfo.workerIndex,
                parallelIndex: testInfo.parallelIndex,
                retry: testInfo.retry
            }, null, 2),
            contentType: "application/json"
        });

        await testInfo.attach("manual-screenshot", {
            body: await page.screenshot(),
            contentType: "image/png"
        });

        console.log(
            testCase.id,
            "browser:", actualBrowser,
            "worker:", testInfo.workerIndex,
            "parallel:", testInfo.parallelIndex
        );

        if (testCase.intentionalFailure) {
            expect(
                false,
                "POC_INTENTIONAL_ARTIFACT_FAILURE"
            ).toBe(true);
        }
    });
}
