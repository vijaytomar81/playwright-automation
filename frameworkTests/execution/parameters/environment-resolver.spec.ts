import { expect, test } from "@playwright/test";

import { environmentConfig } from "@config/execution/environment.config";

import { FrameworkError } from "@framework/execution/errors/framework-error";

import { resolveEnvironment } from "@framework/execution/parameters/environment-resolver";

import type { EnvironmentResolutionOptions } from "@framework/execution/parameters/environment-resolver";

/**
 * Resolve environment using the authoritative configuration.
 *
 * Individual tests can override resolution requirements
 * without modifying shared configuration.
 */
function resolve(overrides: Partial<EnvironmentResolutionOptions> = {}) {
    return resolveEnvironment({
        configuration: environmentConfig,
        environmentRequired: true,
        ...overrides
    });
}

test.describe("Environment parameter resolution", () => {
    test("supports all approved environments", () => {
        expect(Object.keys(environmentConfig).sort()).toEqual([
            "DEMO",
            "DEV",
            "NFT",
            "TEST",
            "UAT"
        ]);

        for (const environment of Object.keys(environmentConfig)) {
            expect(
                resolve({
                    explicit: environment
                })
            ).toEqual({
                value: environment,
                source: "explicit"
            });
        }
    });

    test("gives explicit input precedence over environment input", () => {
        expect(
            resolve({
                explicit: "UAT",
                environment: "TEST"
            })
        ).toEqual({
            value: "UAT",
            source: "explicit"
        });
    });

    test("uses environment input when explicit input is omitted", () => {
        expect(
            resolve({
                environment: "TEST"
            })
        ).toEqual({
            value: "TEST",
            source: "environment"
        });
    });

    test("normalizes explicit input whitespace and case", () => {
        expect(
            resolve({
                explicit: " dev "
            })
        ).toEqual({
            value: "DEV",
            source: "explicit"
        });
    });

    test("normalizes environment input whitespace and case", () => {
        expect(
            resolve({
                environment: " uAt "
            })
        ).toEqual({
            value: "UAT",
            source: "environment"
        });
    });

    test("rejects missing mandatory environment", () => {
        expect(() => resolve()).toThrow(/An execution environment must be specified/);
    });

    test("permits omitted environment for independent operations", () => {
        expect(
            resolve({
                environmentRequired: false
            })
        ).toBeUndefined();
    });

    test("validates supplied environment for independent operations", () => {
        expect(
            resolve({
                explicit: "DEMO",
                environmentRequired: false
            })
        ).toEqual({
            value: "DEMO",
            source: "explicit"
        });
    });

    test("rejects unsupported explicit environment", () => {
        expect(() =>
            resolve({
                explicit: "PROD"
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("rejects unsupported environment input", () => {
        expect(() =>
            resolve({
                environment: "PROD"
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("rejects invalid explicit input without silent fallback", () => {
        expect(() =>
            resolve({
                explicit: "PROD",
                environment: "TEST"
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("rejects empty explicit input without silent fallback", () => {
        expect(() =>
            resolve({
                explicit: "",
                environment: "TEST"
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("rejects whitespace-only environment input", () => {
        expect(() =>
            resolve({
                environment: "   "
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("rejects multiple environment values", () => {
        expect(() =>
            resolve({
                explicit: "DEV,UAT"
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("rejects invalid environment even when optional", () => {
        expect(() =>
            resolve({
                explicit: "PROD",
                environmentRequired: false
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("provides structured missing environment diagnostics", () => {
        expect(() => resolve()).toThrow(FrameworkError);

        expect(() => resolve()).toThrow(
            expect.objectContaining({
                category: "validation",
                code: "MISSING_ENVIRONMENT",
                details: {
                    supportedEnvironments: Object.keys(environmentConfig).join(", ")
                }
            })
        );
    });

    test("provides structured invalid environment diagnostics", () => {
        expect(() =>
            resolve({
                explicit: "PROD"
            })
        ).toThrow(
            expect.objectContaining({
                category: "validation",
                code: "INVALID_ENVIRONMENT",
                details: {
                    source: "explicit",
                    supportedEnvironments: Object.keys(environmentConfig).join(", ")
                }
            })
        );
    });

    test("supports configuration-driven environment extensions", () => {
        expect(
            resolve({
                explicit: " staging ",
                configuration: {
                    ...environmentConfig,
                    STAGING: {}
                }
            })
        ).toEqual({
            value: "STAGING",
            source: "explicit"
        });
    });

    test("returns immutable resolved environment information", () => {
        const result = resolve({
            explicit: "NFT"
        });

        expect(result).toBeDefined();
        expect(Object.isFrozen(result)).toBe(true);
    });

    test("preserves immutable authoritative environment configuration", () => {
        expect(Object.isFrozen(environmentConfig)).toBe(true);

        expect(
            Object.values(environmentConfig).every((definition) => Object.isFrozen(definition))
        ).toBe(true);
    });
});
