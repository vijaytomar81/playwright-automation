export const playwrightSettings = {
    execution: {
        projectName: "execution",
        fullyParallel: true,
        workers: 1,
        retries: 0,
        repeatEach: 1,
        timeout: 60_000,
        expectTimeout: 10_000,
        artifacts: {
            screenshot: {
                mode: "only-on-failure",
                fullPage: true
            },
            video: "retain-on-failure",
            trace: "retain-on-failure"
        }
    },
    browser: {
        headless: true,
        viewport: {
            width: 1280,
            height: 720
        }
    }
} as const;
