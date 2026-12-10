import type { BrowserConfiguration } from "./execution.types";

/**
 * Authoritative browser configuration and selection policies.
 *
 * Supported browsers are derived from the configured browser keys.
 * Browser-specific settings are introduced only when required.
 *
 * Actual browser versions are obtained from native Playwright
 * runtime information rather than static configuration.
 */
export const browserConfig: BrowserConfiguration = Object.freeze({
    browsers: Object.freeze({
        chromium: Object.freeze({}),
        firefox: Object.freeze({}),
        webkit: Object.freeze({})
    }),

    defaultBrowser: "chromium",

    // Browser selection priority, highest to lowest.
    selectionPriority: Object.freeze(["testCase", "execution", "default"] as const)
});
