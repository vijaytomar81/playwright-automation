import {

    expect
} from "@playwright/test";
import { test as base } from "./browser.fixture";

import { resolveBrowser } from "./browser-resolution";
import type { BrowserName } from "./browser-resolution";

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

const testCases: {
    id: string;
    browser?: BrowserName;
}[] = [
    { id: "POC-001" },
    { id: "POC-002", browser: "firefox" },
    { id: "POC-003", browser: "webkit" },
    { id: "POC-004" }
];

for (const testCase of testCases) {
    const expected = resolveBrowser(testCase.browser);

    const test = browserTests[expected];

    test(
        testCase.id + " - Native browser verification",
        async ({
            browser,
            browserName,
            context,
            page
        }, testInfo) => {
            expect(browserName).toBe(expected);

            expect(browser.browserType().name())
                .toBe(expected);

            expect(context.browser()).toBe(browser);

            expect(page.context()).toBe(context);

            expect(page.viewportSize()).toEqual({
                width: 1440,
                height: 900
            });

            await page.setContent(
                `<h1>${expected}</h1>`
            );

            await expect(page.locator("h1"))
                .toHaveText(expected);

            const settings = await page.evaluate(() => ({
                locale: navigator.language,
                timezone: Intl.DateTimeFormat()
                    .resolvedOptions().timeZone
            }));

            expect(settings.locale).toBe("en-GB");

            expect(settings.timezone)
                .toBe("Europe/London");

            console.log(
                testCase.id,
                "browser:", browserName,
                "worker:", testInfo.workerIndex,
                "parallel:", testInfo.parallelIndex
            );

            console.log(
                testCase.id,
                "ALL NATIVE FIXTURES: PASS"
            );
        }
    );
}
