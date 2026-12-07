import { test as base } from "./browser.fixture";

export const test = base.extend({
    browser: [
        async ({ browser }, use, workerInfo) => {
            const worker = workerInfo.workerIndex;
            const pid = process.pid;

            console.log(
                "BROWSER CONNECTED",
                "worker:", worker,
                "pid:", pid,
                "browser:", browser.browserType().name()
            );

            browser.once("disconnected", () => {
                console.log(
                    "BROWSER DISCONNECTED",
                    "worker:", worker,
                    "pid:", pid
                );
            });

            try {
                await use(browser);
            } finally {
                console.log(
                    "BROWSER FIXTURE RELEASED",
                    "worker:", worker,
                    "pid:", pid
                );
            }
        },
        { scope: "worker" }
    ],

    context: async ({ context }, use, testInfo) => {
        const title = testInfo.title;

        console.log("CONTEXT CREATED", title);

        context.once("close", () => {
            console.log("CONTEXT CLOSED", title);
        });

        try {
            await use(context);
        } finally {
            console.log("CONTEXT FIXTURE RELEASED", title);
        }
    },

    page: async ({ page }, use, testInfo) => {
        const title = testInfo.title;

        console.log("PAGE CREATED", title);

        page.once("close", () => {
            console.log("PAGE CLOSED", title);
        });

        try {
            await use(page);
        } finally {
            console.log("PAGE FIXTURE RELEASED", title);
        }
    }
});
