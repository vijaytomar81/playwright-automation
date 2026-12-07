import { expect } from "@playwright/test";
import { test as base } from "./context-lifecycle.fixture";
import { resolveBrowser } from "./browser-resolution";

const test = base.extend<{}, {}>({
    browserName: resolveBrowser()
});

const origin = "https://failure.example.test";

test.describe("Native failure cleanup", () => {
    test.describe.configure({ mode: "default" });

    test.beforeEach(async ({ page }) => {
        await page.route(`${origin}/**`, async route => {
            await route.fulfill({
                status: 200,
                contentType: "text/html",
                body: "<html><body>Failure cleanup POC</body></html>"
            });
        });

        await page.goto(origin);
    });

    test("FAILURE-001 - Intentional assertion failure", async ({
        browser,
        context,
        page
    }, testInfo) => {
        expect(browser.isConnected()).toBe(true);

        await context.addCookies([
            {
                name: "failure-cookie",
                value: "failed-test",
                url: origin
            }
        ]);

        await page.evaluate(() => {
            localStorage.setItem("failure-local", "failed-test");
            sessionStorage.setItem("failure-session", "failed-test");
        });

        expect(await context.cookies(origin)).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    name: "failure-cookie",
                    value: "failed-test"
                })
            ])
        );

        expect(await page.evaluate(() =>
            localStorage.getItem("failure-local")
        )).toBe("failed-test");

        expect(await page.evaluate(() =>
            sessionStorage.getItem("failure-session")
        )).toBe("failed-test");

        console.log("FAILURE-001: STATE POPULATED");

        console.log(
            "FAILURE-001: INTENTIONAL FAILURE",
            "worker:", testInfo.workerIndex,
            "parallel:", testInfo.parallelIndex,
            "pid:", process.pid
        );

        expect(
            false,
            "POC_INTENTIONAL_ASSERTION_FAILURE"
        ).toBe(true);
    });

    test("FAILURE-002 - Verify recovery after failure", async ({
        browser,
        context,
        page
    }, testInfo) => {
        console.log(
            "FAILURE-002: RECOVERY WORKER",
            "worker:", testInfo.workerIndex,
            "parallel:", testInfo.parallelIndex,
            "pid:", process.pid
        );

        expect(browser.isConnected()).toBe(true);
        expect(context.browser()).toBe(browser);
        expect(page.context()).toBe(context);

        expect(await context.cookies(origin)).toEqual([]);

        expect(await page.evaluate(() =>
            localStorage.getItem("failure-local")
        )).toBeNull();

        expect(await page.evaluate(() =>
            sessionStorage.getItem("failure-session")
        )).toBeNull();

        expect(browser.contexts()).toEqual([context]);

        console.log("FAILURE RECOVERY: PASS");
        console.log("POST-FAILURE CONTEXT ISOLATION: PASS");
    });
});
