import { browserConfig } from "@config/execution/browser.config";

import type { BrowserName } from "@config/execution/execution.types";

import { requireConfigurationContext } from "../context/context-propagation";

import { FrameworkError } from "../errors/framework-error";

import {
    normalizeTestCaseBrowser,
    resolveDiscoveryTestBrowser
} from "../parameters/browser-resolver";

import {
    createResolvedBrowserAnnotation,
    readResolvedBrowserAnnotation
} from "../discovery/test-metadata";

import { test as base } from "./execution.fixture";
import { executionDevice } from "./execution-device";

import type { TestContext } from "../context/context.types";

/**
 * Native test-scoped execution fixtures.
 */
export interface BrowserTestFixtures {
    readonly testContext: TestContext;
    readonly browserRegistrationValidation: void;
}

/**
 * Extend native execution fixtures with immutable
 * test-attempt context.
 *
 * Browser, context and page lifecycle management
 * remains entirely owned by Playwright.
 */
export const test = base.extend<BrowserTestFixtures>({
    browserRegistrationValidation: [
        async ({ browser, browserName, channel, page }, use, testInfo) => {
            const registeredBrowser = readResolvedBrowserAnnotation(testInfo.annotations);

            if (registeredBrowser !== undefined && registeredBrowser !== browserName) {
                throw new FrameworkError({
                    category: "execution",
                    code: "NATIVE_BROWSER_CONFIGURATION_MISMATCH",
                    message: "Native browser configuration does not match the registered browser.",
                    details: {
                        nativeTestId: testInfo.testId,
                        registeredBrowser,
                        configuredBrowser: browserName
                    }
                });
            }

            await testInfo.attach("evidence:browser", {
                body: browserName,
                contentType: "text/plain"
            });
            const headless = testInfo.project.use.headless;
            if (typeof headless === "boolean") {
                await testInfo.attach("evidence:headless", {
                    body: JSON.stringify(headless),
                    contentType: "application/json"
                });
            }
            await testInfo.attach("evidence:browserChannel", {
                body: channel ?? "",
                contentType: "text/plain"
            });
            await testInfo.attach("evidence:browserVersion", {
                body: browser.version(),
                contentType: "text/plain"
            });
            const viewport = page.viewportSize();
            if (viewport) {
                await testInfo.attach("evidence:viewport", {
                    body: `${viewport.width}x${viewport.height}`,
                    contentType: "text/plain"
                });
            }
            await testInfo.attach("evidence:device", {
                body: executionDevice(testInfo.project.use),
                contentType: "text/plain"
            });
            await use();
        },
        { auto: true }
    ],

    testContext: async (
        {
            workerContext,
            browser,
            browserName,
            browserRegistrationValidation: _browserRegistrationValidation
        },
        use,
        testInfo
    ) => {
        const actualBrowserName = browser.browserType().name();

        if (actualBrowserName !== browserName) {
            throw new FrameworkError({
                category: "execution",
                code: "NATIVE_BROWSER_MISMATCH",
                message: "The native browser does not match the resolved browser selection.",
                details: {
                    expectedBrowser: browserName,
                    actualBrowser: actualBrowserName
                }
            });
        }

        const context: TestContext = Object.freeze({
            worker: workerContext,

            identity: Object.freeze({
                testId: testInfo.testId,
                retry: testInfo.retry,
                repeatEachIndex: testInfo.repeatEachIndex
            }),

            browserName,
            browserVersion: browser.version()
        });

        await use(context);
    }
});

/**
 * Native browser-specific test types.
 *
 * These extensions configure native browser selection
 * without creating or managing browser instances.
 */
const browserTests = Object.freeze({
    chromium: test.extend<object>({
        browserName: "chromium"
    }),

    firefox: test.extend<object>({
        browserName: "firefox"
    }),

    webkit: test.extend<object>({
        browserName: "webkit"
    })
});

/**
 * Resolve the native test type before logical test
 * registration using the configured browser selection policy.
 *
 * Discovery may use provisional browser resolution.
 * Strict execution validation rejects invalid original
 * execution browser input before test execution.
 */
export function resolveBrowserTestRegistration(requestedBrowser?: string): BrowserTestRegistration {
    const configurationContext = requireConfigurationContext();

    const { explicit, environment } = configurationContext.requestedParameters;

    const resolved = resolveDiscoveryTestBrowser({
        testCase: normalizeTestCaseBrowser(requestedBrowser),
        explicit: explicit.browser,
        environment: environment.browser,
        configuration: browserConfig
    });

    return createBrowserTestRegistration(resolved.value);
}

export { expect } from "@playwright/test";

/**
 * Native registration information derived from one
 * resolved browser selection.
 */
export interface BrowserTestRegistration {
    readonly test: typeof test;
    readonly annotation: ReturnType<typeof createResolvedBrowserAnnotation>;
}

/**
 * Prepare native registration for a resolved browser.
 *
 * Browser configuration and discovery metadata originate
 * from the same canonical browser value.
 */
export function createBrowserTestRegistration(browserName: BrowserName): BrowserTestRegistration {
    return Object.freeze({
        test: browserTests[browserName],
        annotation: createResolvedBrowserAnnotation(browserName)
    });
}
