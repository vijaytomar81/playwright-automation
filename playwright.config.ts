import { defineConfig } from "@playwright/test";
import { playwrightSettings } from "@config/playwright.config";

const { execution, browser, reporting } = playwrightSettings;

export default defineConfig({
    testDir: ".",

    testMatch: [
        "**/frameworkTests/**/*.spec.ts",
        "**/automationLayer/**/*.spec.ts",
        "**/automationLayer/**/*.test.ts"
    ],

    testIgnore: [
        "**/node_modules/**",
        "**/dist/**",
        "**/build/**",
        "**/coverage/**",
        "**/test-results/**",
        "**/playwright-report/**",
        "**/blob-report/**",
        "**/allure-results/**",
        "**/allure-report/**",
        "**/evidence-reports/**",
        "**/custom-test-reports/**",
        "**/common-job/**",
        "**/reports/**"
    ],

    fullyParallel: execution.fullyParallel,
    forbidOnly: Boolean(process.env.CI),
    workers: execution.workers,
    retries: execution.retries,
    timeout: execution.timeout,

    expect: {
        timeout: execution.expectTimeout
    },

    outputDir: reporting.artifacts,

    reporter: [
        ["list"],
        [
            "html",
            {
                outputFolder: reporting.html,
                open: "never"
            }
        ],
        [
            "json",
            {
                outputFile: reporting.json
            }
        ],
        [
            "junit",
            {
                outputFile: reporting.junit
            }
        ]
    ],

    use: {
        headless: browser.headless,
        viewport: browser.viewport,
        screenshot: {
            mode: "only-on-failure",
            fullPage: true
        },
        video: "off",
        trace: "retain-on-failure"
    },

    projects: [
        {
            name: "chromium",
            use: { browserName: "chromium" }
        },
        {
            name: "firefox",
            use: { browserName: "firefox" }
        },
        {
            name: "webkit",
            use: { browserName: "webkit" }
        }
    ]
});
