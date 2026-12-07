import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: ".",
    testMatch: "**/*.spec.ts",
    fullyParallel: true,
    workers: 2,
    retries: 0,
    reporter: "list",
    globalSetup: process.env.POC_SKIP_GLOBAL_SETUP === "true"
        ? undefined
        : "./global-setup.ts",
    outputDir: "../projectReview/windows-poc/test-results",
    projects: [
        {
            name: "execution",
            use: {
                headless: true,
                viewport: {
                    width: 1440,
                    height: 900
                },
                locale: "en-GB",
                timezoneId: "Europe/London"
            }
        }
    ]
});
