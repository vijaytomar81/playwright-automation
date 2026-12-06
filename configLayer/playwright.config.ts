export const playwrightSettings = {
    execution: {
        fullyParallel: true,
        workers: 1,
        retries: 0,
        timeout: 60_000,
        expectTimeout: 10_000
    },
    browser: {
        headless: true,
        viewport: {
            width: 1280,
            height: 720
        }
    },
    reporting: {
        html: "playwright-report",
        json: "results.json",
        junit: "results.xml",
        artifacts: "test-results"
    }
} as const;
