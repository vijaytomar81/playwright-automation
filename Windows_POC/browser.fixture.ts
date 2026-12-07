import { test as base } from "@playwright/test";
import {
    validateExecutionBrowser
} from "./browser-resolution";

type WorkerFixtures = {
    executionBrowserValidated: boolean;
};

export const test = base.extend<{}, WorkerFixtures>({
    executionBrowserValidated: [
        async ({}, use) => {
            const browser = validateExecutionBrowser();

            console.log(
                "WORKER VALIDATION: PASS",
                browser
            );

            await use(true);
        },
        {
            scope: "worker",
            auto: true
        }
    ],

    browser: [
        async ({
            browser,
            executionBrowserValidated
        }, use) => {
            if (!executionBrowserValidated) {
                throw new Error(
                    "Execution browser validation missing."
                );
            }

            await use(browser);
        },
        {
            scope: "worker"
        }
    ]
});
