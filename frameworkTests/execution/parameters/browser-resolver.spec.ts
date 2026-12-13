import { expect, test } from "@playwright/test";

import { browserConfig } from "@config/execution/browser.config";

import { FrameworkError } from "@framework/execution/errors/framework-error";

import {
    normalizeTestCaseBrowser,
    resolveBrowser,
    resolveTestBrowser
} from "@framework/execution/parameters/browser-resolver";

import type { BrowserResolutionOptions } from "@framework/execution/parameters/browser-resolver";

/**
 * Resolve browser selection using the authoritative configuration.
 *
 * Individual tests can override configuration without
 * modifying shared browser policies.
 */
function resolve(overrides: Partial<BrowserResolutionOptions> = {}) {
    return resolveBrowser({
        configuration: browserConfig,
        ...overrides
    });
}

test.describe("Browser parameter resolution", () => {
    test("supports all approved native browsers", () => {
        expect(Object.keys(browserConfig.browsers).sort()).toEqual([
            "chromium",
            "firefox",
            "webkit"
        ]);

        for (const browser of Object.keys(browserConfig.browsers)) {
            expect(
                resolve({
                    explicit: browser
                })
            ).toEqual({
                value: browser,
                source: "explicit"
            });
        }
    });

    test("uses the approved default browser", () => {
        expect(resolve()).toEqual({
            value: "chromium",
            source: "default"
        });
    });

    test("prefers a configured case browser and treats a blank case value as no override", () => {
        expect(
            resolveTestBrowser({
                configuration: browserConfig,
                testCase: normalizeTestCaseBrowser(" Firefox "),
                explicit: "chromium"
            })
        ).toEqual({ value: "firefox", source: "testCase" });
        expect(
            resolveTestBrowser({
                configuration: browserConfig,
                testCase: normalizeTestCaseBrowser("  "),
                explicit: "webkit"
            })
        ).toEqual({ value: "webkit", source: "explicit" });
    });

    test("gives explicit input precedence over environment input", () => {
        expect(
            resolve({
                explicit: "firefox",
                environment: "webkit"
            })
        ).toEqual({
            value: "firefox",
            source: "explicit"
        });
    });

    test("gives environment input precedence over configured default", () => {
        expect(
            resolve({
                environment: "webkit"
            })
        ).toEqual({
            value: "webkit",
            source: "environment"
        });
    });

    test("normalizes explicit browser whitespace and case", () => {
        expect(
            resolve({
                explicit: " Firefox "
            })
        ).toEqual({
            value: "firefox",
            source: "explicit"
        });
    });

    test("normalizes environment browser whitespace and case", () => {
        expect(
            resolve({
                environment: " WEBKIT "
            })
        ).toEqual({
            value: "webkit",
            source: "environment"
        });
    });

    test("rejects unsupported explicit browser", () => {
        expect(() =>
            resolve({
                explicit: "safari"
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("rejects unsupported environment browser", () => {
        expect(() =>
            resolve({
                environment: "safari"
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("rejects invalid explicit browser without silent fallback", () => {
        expect(() =>
            resolve({
                explicit: "safari",
                environment: "chromium"
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("rejects empty explicit browser without silent fallback", () => {
        expect(() =>
            resolve({
                explicit: "",
                environment: "firefox"
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("rejects whitespace-only environment browser", () => {
        expect(() =>
            resolve({
                environment: "   "
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("rejects multiple browser selections", () => {
        expect(() =>
            resolve({
                explicit: "chromium,firefox"
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("supports a configurable default browser", () => {
        expect(
            resolve({
                configuration: {
                    ...browserConfig,
                    defaultBrowser: "firefox"
                }
            })
        ).toEqual({
            value: "firefox",
            source: "default"
        });
    });

    test("supports a configured subset of native browsers", () => {
        expect(
            resolve({
                configuration: {
                    selectionPriority: browserConfig.selectionPriority,
                    browsers: {
                        firefox: {},
                        webkit: {}
                    },
                    defaultBrowser: "firefox"
                }
            })
        ).toEqual({
            value: "firefox",
            source: "default"
        });
    });

    test("rejects native browsers excluded from configuration", () => {
        expect(() =>
            resolve({
                explicit: "chromium",
                configuration: {
                    selectionPriority: browserConfig.selectionPriority,
                    browsers: {
                        firefox: {},
                        webkit: {}
                    },
                    defaultBrowser: "firefox"
                }
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("rejects a default browser absent from supported configuration", () => {
        expect(() =>
            resolve({
                configuration: {
                    selectionPriority: browserConfig.selectionPriority,
                    browsers: {
                        firefox: {}
                    },
                    defaultBrowser: "chromium"
                }
            })
        ).toThrow(/The configured default browser is not supported/);
    });

    test("rejects invalid default configuration despite valid explicit input", () => {
        expect(() =>
            resolve({
                explicit: "firefox",
                configuration: {
                    selectionPriority: browserConfig.selectionPriority,
                    browsers: {
                        firefox: {}
                    },
                    defaultBrowser: "chromium"
                }
            })
        ).toThrow(/The configured default browser is not supported/);
    });

    test("rejects empty supported browser configuration", () => {
        expect(() =>
            resolve({
                configuration: {
                    selectionPriority: browserConfig.selectionPriority,
                    browsers: {},
                    defaultBrowser: "chromium"
                }
            })
        ).toThrow(/The configured default browser is not supported/);
    });

    test("provides structured invalid browser diagnostics", () => {
        const action = () =>
            resolve({
                explicit: "safari"
            });

        expect(action).toThrow(FrameworkError);

        expect(action).toThrow(
            expect.objectContaining({
                category: "validation",
                code: "INVALID_BROWSER",
                details: {
                    source: "explicit",
                    supportedBrowsers: Object.keys(browserConfig.browsers).join(", ")
                }
            })
        );
    });

    test("provides structured invalid configuration diagnostics", () => {
        expect(() =>
            resolve({
                configuration: {
                    selectionPriority: browserConfig.selectionPriority,
                    browsers: {
                        firefox: {}
                    },
                    defaultBrowser: "chromium"
                }
            })
        ).toThrow(
            expect.objectContaining({
                category: "configuration",
                code: "INVALID_DEFAULT_BROWSER",
                details: {
                    defaultBrowser: "chromium",
                    supportedBrowsers: "firefox"
                }
            })
        );
    });

    test("returns immutable resolved browser information", () => {
        expect(Object.isFrozen(resolve())).toBe(true);
    });

    test("preserves immutable authoritative browser configuration", () => {
        expect(Object.isFrozen(browserConfig)).toBe(true);
        expect(Object.isFrozen(browserConfig.browsers)).toBe(true);

        expect(
            Object.values(browserConfig.browsers).every((definition) => Object.isFrozen(definition))
        ).toBe(true);
    });
});
