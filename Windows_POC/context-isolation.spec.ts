import { expect } from "@playwright/test";
import type {
    Browser,
    BrowserContext,
    Page
} from "@playwright/test";
import { test as base } from "./context-lifecycle.fixture";
import { resolveBrowser } from "./browser-resolution";

const test = base.extend<{}, {}>({
    browserName: resolveBrowser()
});

const origin = "https://isolation.example.test";

let previousBrowser: Browser | undefined;
let previousContext: BrowserContext | undefined;
let previousPage: Page | undefined;
let previousWorker: number | undefined;
let previousContextClosed = false;

test.describe("Native context isolation", () => {
    test.describe.configure({ mode: "default" });

    test.beforeEach(async ({ page }) => {
        await page.route(`${origin}/**`, async route => {
            await route.fulfill({
                status: 200,
                contentType: "text/html",
                body: "<html><body>Isolation POC</body></html>"
            });
        });

        await page.goto(origin);
    });

    test("ISOLATION-001 - Populate browser context", async ({
        browser,
        context,
        page
    }, testInfo) => {
        previousBrowser = browser;
        previousContext = context;
        previousPage = page;
        previousWorker = testInfo.workerIndex;

        context.once("close", () => {
            previousContextClosed = true;
        });

        await context.addCookies([
            {
                name: "isolation-cookie",
                value: "test-one",
                url: origin
            }
        ]);

        await page.evaluate(() => {
            localStorage.setItem("isolation-local", "test-one");
            sessionStorage.setItem("isolation-session", "test-one");
        });

        expect(await context.cookies(origin)).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    name: "isolation-cookie",
                    value: "test-one"
                })
            ])
        );

        expect(await page.evaluate(() =>
            localStorage.getItem("isolation-local")
        )).toBe("test-one");

        expect(await page.evaluate(() =>
            sessionStorage.getItem("isolation-session")
        )).toBe("test-one");

        console.log("ISOLATION-001: STATE POPULATED");
    });

    test("ISOLATION-002 - Verify clean browser context", async ({
        browser,
        context,
        page
    }, testInfo) => {
        expect(previousBrowser).toBeDefined();
        expect(previousContext).toBeDefined();
        expect(previousPage).toBeDefined();

        expect(browser).toBe(previousBrowser);
        expect(testInfo.workerIndex).toBe(previousWorker);

        console.log("BROWSER REUSE: PASS");

        expect(context).not.toBe(previousContext);
        expect(page).not.toBe(previousPage);

        console.log("CONTEXT AND PAGE IDENTITY: PASS");

        expect(previousContextClosed).toBe(true);
        expect(previousPage?.isClosed()).toBe(true);

        console.log("PREVIOUS CONTEXT AND PAGE CLEANUP: PASS");

        expect(await context.cookies(origin)).toEqual([]);

        console.log("COOKIE ISOLATION: PASS");

        expect(await page.evaluate(() =>
            localStorage.getItem("isolation-local")
        )).toBeNull();

        console.log("LOCAL STORAGE ISOLATION: PASS");

        expect(await page.evaluate(() =>
            sessionStorage.getItem("isolation-session")
        )).toBeNull();

        console.log("SESSION STORAGE ISOLATION: PASS");

        expect(browser.contexts()).toEqual([context]);

        console.log("ACTIVE CONTEXT COUNT: PASS");
        console.log("ALL CONTEXT ISOLATION CHECKS: PASS");
    });
});
