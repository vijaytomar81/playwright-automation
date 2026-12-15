import { browserConfig } from "@config/execution/browser.config";
import { playwrightSettings } from "@config/playwright.config";

import type { BrowserName } from "@config/execution/execution.types";

import {
    requireConfigurationContext,
    requireRunContext
} from "@framework/execution/context/context-propagation";

import {
    expect,
    resolveBrowserTestRegistration,
    createBrowserTestRegistration
} from "@framework/execution/fixtures/browser.fixture";

const supportedBrowsers = Object.keys(browserConfig.browsers) as BrowserName[];

const { test, annotation } = resolveBrowserTestRegistration();

test.describe("Native execution browser selection", { annotation }, () => {
    test("Uses the resolved execution-level browser", async ({
        browser,
        browserName,
        runContext
    }) => {
        expect(browserName).toBe(runContext.resolvedParameters.browser.value);

        expect(browser.browserType().name()).toBe(browserName);
    });

    test("Preserves the propagated run identity", ({ runContext, workerContext }) => {
        const inherited = requireRunContext();
        const configuration = requireConfigurationContext();

        expect(runContext.operationScope).toBe(configuration.operationScope);
        expect(runContext.requestedParameters).toEqual(configuration.requestedParameters);
        expect(runContext.resolvedParameters).toEqual(configuration.resolvedParameters);

        expect(runContext.identity).toEqual(inherited.identity);

        expect(workerContext.run.identity).toEqual(runContext.identity);

        expect(workerContext.run.artifacts).toEqual(runContext.artifacts);
    });
});

for (const expectedBrowser of supportedBrowsers) {
    const { test, annotation } = createBrowserTestRegistration(expectedBrowser);

    test.describe(`Native browser verification [${expectedBrowser}]`, { annotation }, () => {
        test("Applies the explicit browser override", async ({
            browser,
            browserName,
            workerContext
        }) => {
            expect(browserName).toBe(expectedBrowser);

            expect(browser.browserType().name()).toBe(expectedBrowser);

            expect(workerContext.browserName).toBe(expectedBrowser);
        });

        test("Uses authoritative native browser resources", async ({ browser, context, page }) => {
            expect(context.browser()).toBe(browser);

            expect(page.context()).toBe(context);

            await page.setContent(`<h1>${expectedBrowser}</h1>`);

            await expect(page.getByRole("heading")).toHaveText(expectedBrowser);
        });

        test("Inherits configured viewport settings", async ({ page }) => {
            expect(page.viewportSize()).toEqual(playwrightSettings.browser.viewport);
        });

        test("Captures the actual native browser version", async ({
            browser,
            testContext
        }, testInfo) => {
            expect(testContext.browserName).toBe(expectedBrowser);

            expect(testContext.browserVersion).toBe(browser.version());

            expect(testContext.browserVersion.length).toBeGreaterThan(0);
            expect(testInfo.attachments.map(({ name }) => name)).toEqual(
                expect.arrayContaining([
                    "evidence:browserVersion",
                    "evidence:browserChannel",
                    "evidence:viewport",
                    "evidence:device"
                ])
            );
        });

        test("Captures native worker identity", ({ workerContext }, testInfo) => {
            expect(workerContext.identity.workerIndex).toBe(testInfo.workerIndex);

            expect(workerContext.identity.parallelIndex).toBe(testInfo.parallelIndex);

            expect(Object.isFrozen(workerContext)).toBe(true);

            expect(Object.isFrozen(workerContext.identity)).toBe(true);
        });

        test("Captures native test attempt identity", ({ testContext }, testInfo) => {
            expect(testContext.identity).toEqual({
                testId: testInfo.testId,
                retry: testInfo.retry,
                repeatEachIndex: testInfo.repeatEachIndex
            });

            expect(Object.isFrozen(testContext)).toBe(true);

            expect(Object.isFrozen(testContext.identity)).toBe(true);
        });

        test("Associates test context with its worker and run", ({
            runContext,
            workerContext,
            testContext
        }) => {
            expect(testContext.worker).toBe(workerContext);

            expect(workerContext.run).toBe(runContext);

            expect(testContext.worker.run.identity).toEqual(runContext.identity);
        });
    });
}
