import { browserConfig } from "@config/execution/browser.config";
import { playwrightSettings } from "@config/playwright.config";
import { reportingConfig } from "@config/execution/reporting.config";

import type { BrowserName } from "@config/execution/execution.types";

import {
    expect,
    createBrowserTestRegistration
} from "@framework/execution/fixtures/browser.fixture";

const supportedBrowsers = Object.keys(browserConfig.browsers) as BrowserName[];

for (const browserName of supportedBrowsers) {
    const { test, annotation } = createBrowserTestRegistration(browserName);

    test.describe(`Playwright Foundation [${browserName}]`, { annotation }, () => {
        test("Framework configuration and path alias", () => {
            expect(playwrightSettings.execution.workers).toBe(1);
            expect(playwrightSettings.execution.retries).toBe(0);
            expect(reportingConfig.destinations.json.path).toBe("results.json");
            expect(reportingConfig.destinations.junit.path).toBe("results.xml");
            expect(reportingConfig.destinations.frameworkErrors.path).toBe("framework-logs.json");
            expect(reportingConfig.destinations.dataGenerationLogs.path).toBe(
                "data-preparation-logs.json"
            );
        });

        test("Browser launch and page interaction", async ({ page }, testInfo) => {
            expect(testInfo.attachments).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ name: "evidence:browserVersion" })
                ])
            );
            await page.setContent(`
            <html>
                <head>
                    <title>Framework Verification</title>
                </head>
                <body>
                    <h1>Playwright Foundation</h1>
                    <input id="name" aria-label="Name">
                    <button id="submit">Submit</button>
                    <div id="result" role="status"></div>
                    <script>
                        document.getElementById("submit").onclick = () => {
                            document.getElementById("result").textContent =
                                document.getElementById("name").value;
                        };
                    </script>
                </body>
            </html>
        `);

            await expect(page).toHaveTitle("Framework Verification");

            await expect(
                page.getByRole("heading", {
                    name: "Playwright Foundation"
                })
            ).toBeVisible();

            await page
                .getByRole("textbox", {
                    name: "Name"
                })
                .fill("Framework");

            await page
                .getByRole("button", {
                    name: "Submit"
                })
                .click();

            await expect(page.getByRole("status")).toHaveText("Framework");
        });

        test("Browser context and viewport", async ({ page }) => {
            expect(page.viewportSize()).toEqual(playwrightSettings.browser.viewport);

            await page.setContent("<h1>Browser Context</h1>");

            await expect(page.getByRole("heading")).toHaveText("Browser Context");
        });
    });
}
