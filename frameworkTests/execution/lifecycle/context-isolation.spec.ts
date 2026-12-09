import { browserConfig } from "@config/execution/browser.config";

import type { BrowserName } from "@config/execution/execution.types";

import {
    expect,
    createBrowserTestRegistration
} from "@framework/execution/fixtures/browser.fixture";

const supportedBrowsers = Object.keys(browserConfig.browsers) as BrowserName[];

const verificationOrigin = "https://framework-verification.test";

for (const expectedBrowser of supportedBrowsers) {
    const { test, annotation } = createBrowserTestRegistration(expectedBrowser);

    test.describe(`Native context isolation [${expectedBrowser}]`, { annotation }, () => {
        test("Provides an initially isolated browser context", async ({ context, page }) => {
            expect(await context.cookies()).toEqual([]);

            expect(context.pages()).toHaveLength(1);

            expect(page.context()).toBe(context);
        });

        test("Isolates cookies between native browser contexts", async ({ browser, context }) => {
            const independentContext = await browser.newContext();

            try {
                await context.addCookies([
                    {
                        name: "framework-session",
                        value: "primary-context",
                        url: verificationOrigin
                    }
                ]);

                expect(await context.cookies(verificationOrigin)).toEqual(
                    expect.arrayContaining([
                        expect.objectContaining({
                            name: "framework-session",
                            value: "primary-context"
                        })
                    ])
                );

                expect(await independentContext.cookies(verificationOrigin)).toEqual([]);
            } finally {
                await independentContext.close();
            }
        });

        test("Isolates page content between native contexts", async ({ browser, page }) => {
            const independentContext = await browser.newContext();

            try {
                const independentPage = await independentContext.newPage();

                await page.setContent("<h1>Primary context</h1>");

                await independentPage.setContent("<h1>Independent context</h1>");

                await expect(page.getByRole("heading")).toHaveText("Primary context");

                await expect(independentPage.getByRole("heading")).toHaveText(
                    "Independent context"
                );

                expect(independentPage.context()).not.toBe(page.context());
            } finally {
                await independentContext.close();
            }
        });

        test("Keeps run and worker information immutable", ({ runContext, workerContext }) => {
            expect(Object.isFrozen(runContext)).toBe(true);

            expect(Object.isFrozen(runContext.identity)).toBe(true);

            expect(Object.isFrozen(runContext.artifacts)).toBe(true);

            expect(Object.isFrozen(workerContext)).toBe(true);

            expect(workerContext.run).toBe(runContext);
        });
    });

    test.describe(`Native test fixture isolation [${expectedBrowser}]`, { annotation }, () => {
        test.describe.configure({
            mode: "default"
        });

        test("Creates test-specific browser state", async ({ context, page }) => {
            expect(await context.cookies()).toEqual([]);

            await context.addCookies([
                {
                    name: "previous-test-state",
                    value: "must-not-leak",
                    url: verificationOrigin
                }
            ]);

            await page.setContent("<h1>Previous test state</h1>");

            await expect(page.getByRole("heading")).toHaveText("Previous test state");

            expect(await context.cookies(verificationOrigin)).toHaveLength(1);
        });

        test("Does not inherit browser state from the previous test", async ({ context, page }) => {
            expect(await context.cookies(verificationOrigin)).toEqual([]);

            await expect(page.getByRole("heading")).toHaveCount(0);

            expect(context.pages()).toHaveLength(1);

            expect(page.context()).toBe(context);
        });
    });
}
