import { expect, test } from "@playwright/test";

import { browserConfig } from "@config/execution/browser.config";
import { environmentConfig } from "@config/execution/environment.config";
import { executionConfig } from "@config/execution/execution.config";
import { hierarchyConfig } from "@config/execution/hierarchy.config";

import { FrameworkError } from "@framework/execution/errors/framework-error";

import { resolveParameters } from "@framework/execution/parameters/parameter-resolver";

import type { ParameterResolutionOptions } from "@framework/execution/parameters/parameter-resolver";

import type { RawExecutionParameters } from "@framework/execution/parameters/parameter.types";

/**
 * Resolve parameters using the approved configuration.
 *
 * Individual tests can override inputs, requirements and
 * configuration dependencies without modifying shared state.
 */
function resolve(
    explicit: RawExecutionParameters = {},
    overrides: Partial<ParameterResolutionOptions> = {}
) {
    return resolveParameters({
        inputs: {
            explicit,
            environment: {}
        },
        requirements: {
            hierarchyRequired: true,
            environmentRequired: true
        },
        ...overrides
    });
}

/**
 * Valid baseline inputs for business execution.
 */
const validInputs: RawExecutionParameters = Object.freeze({
    business: "Allianz",
    brand: "AZO",
    environment: "UAT"
});

test.describe("Consolidated parameter resolution", () => {
    test("resolves valid business execution parameters", () => {
        const result = resolve(validInputs);

        expect(result.hierarchy.combinations).toHaveLength(10);

        expect(result.environment).toEqual({
            value: "UAT",
            source: "explicit"
        });

        expect(result.browser).toEqual({
            value: "chromium",
            source: "default"
        });

        expect(result.mode).toEqual({
            value: "execution",
            source: "default"
        });
    });

    test("resolves complete hierarchy and browser selections", () => {
        const result = resolve({
            ...validInputs,
            product: "Motor",
            channel: "PCW",
            browser: "firefox"
        });

        expect(result.hierarchy.combinations).toHaveLength(4);

        expect(result.browser).toEqual({
            value: "firefox",
            source: "explicit"
        });
    });

    test("normalizes all supplied execution parameters", () => {
        const result = resolve({
            business: " allianz ",
            brand: " azo ",
            product: " motor ",
            channel: " goco ",
            environment: " uat ",
            browser: " FIREFOX ",
            mode: " DISCOVERY "
        });

        expect(result.hierarchy.combinations).toEqual([
            {
                business: "Allianz",
                brand: "AZO",
                product: "Motor",
                channel: "GoCo"
            }
        ]);

        expect(result.environment?.value).toBe("UAT");
        expect(result.browser.value).toBe("firefox");
        expect(result.mode.value).toBe("discovery");
    });

    test("resolves parameters from environment inputs", () => {
        const result = resolve(
            {},
            {
                inputs: {
                    explicit: {},
                    environment: {
                        ...validInputs,
                        browser: "webkit",
                        mode: "discovery"
                    }
                }
            }
        );

        expect(result.hierarchy.parameters.business?.source).toBe("environment");

        expect(result.environment?.source).toBe("environment");
        expect(result.browser.source).toBe("environment");
        expect(result.mode.source).toBe("environment");
    });

    test("gives explicit inputs precedence across parameter domains", () => {
        const result = resolve(
            {},
            {
                inputs: {
                    explicit: {
                        ...validInputs,
                        browser: "firefox",
                        mode: "execution"
                    },
                    environment: {
                        business: "Partnership",
                        brand: "AUDI",
                        environment: "TEST",
                        browser: "webkit",
                        mode: "discovery"
                    }
                }
            }
        );

        expect(result.hierarchy.parameters.business?.value).toBe("Allianz");

        expect(result.hierarchy.parameters.brand?.value).toBe("AZO");

        expect(result.environment?.value).toBe("UAT");
        expect(result.browser.value).toBe("firefox");
        expect(result.mode.value).toBe("execution");
    });

    test("supports explicit discovery mode", () => {
        const result = resolve({
            ...validInputs,
            mode: "discovery"
        });

        expect(result.mode).toEqual({
            value: "discovery",
            source: "explicit"
        });
    });

    test("supports independent framework operations", () => {
        const result = resolve(
            {},
            {
                requirements: {
                    hierarchyRequired: false,
                    environmentRequired: false
                }
            }
        );

        expect(result.hierarchy.parameters).toEqual({});
        expect(result.hierarchy.combinations).toHaveLength(20);
        expect(result.environment).toBeUndefined();
        expect(result.browser.value).toBe("chromium");
        expect(result.mode.value).toBe("execution");
    });

    test("rejects missing mandatory hierarchy parameters", () => {
        expect(() =>
            resolve({
                environment: "UAT"
            })
        ).toThrow(/Mandatory hierarchy parameter 'business'/);
    });

    test("rejects missing mandatory environment", () => {
        expect(() =>
            resolve({
                business: "Allianz",
                brand: "AZO"
            })
        ).toThrow(/An execution environment must be specified/);
    });

    test("propagates hierarchy relationship validation errors", () => {
        expect(() =>
            resolve({
                ...validInputs,
                brand: "AUDI"
            })
        ).toThrow(/Configured ownership: Partnership/);
    });

    test("propagates invalid environment errors", () => {
        expect(() =>
            resolve({
                ...validInputs,
                environment: "PROD"
            })
        ).toThrow(/Invalid execution environment/);
    });

    test("propagates invalid execution browser errors", () => {
        expect(() =>
            resolve({
                ...validInputs,
                browser: "safari"
            })
        ).toThrow(/Invalid browser selection/);
    });

    test("rejects unsupported execution modes", () => {
        expect(() =>
            resolve({
                ...validInputs,
                mode: "unknown"
            })
        ).toThrow(/Invalid execution mode/);
    });

    test("rejects blank execution mode", () => {
        expect(() =>
            resolve({
                ...validInputs,
                mode: " "
            })
        ).toThrow(/Invalid execution mode/);
    });

    test("rejects multiple execution modes", () => {
        expect(() =>
            resolve({
                ...validInputs,
                mode: "discovery,execution"
            })
        ).toThrow(/Invalid execution mode/);
    });

    test("rejects invalid explicit mode without silent fallback", () => {
        expect(() =>
            resolve(
                {},
                {
                    inputs: {
                        explicit: {
                            ...validInputs,
                            mode: "unknown"
                        },
                        environment: {
                            mode: "execution"
                        }
                    }
                }
            )
        ).toThrow(/Invalid execution mode/);
    });

    test("provides structured execution mode diagnostics", () => {
        expect(() =>
            resolve({
                ...validInputs,
                mode: "unknown"
            })
        ).toThrow(
            expect.objectContaining({
                category: "validation",
                code: "INVALID_EXECUTION_MODE",
                details: {
                    source: "explicit",
                    supportedModes: "discovery, execution"
                }
            })
        );
    });

    test("supports injected configuration dependencies", () => {
        const result = resolve(validInputs, {
            configuration: {
                hierarchy: hierarchyConfig,
                environment: environmentConfig,
                browser: {
                    ...browserConfig,
                    defaultBrowser: "firefox"
                },
                execution: {
                    ...executionConfig,
                    defaultMode: "discovery",
                    hierarchyDefaults: {
                        product: "Motor"
                    }
                }
            }
        });

        expect(result.browser.value).toBe("firefox");
        expect(result.mode.value).toBe("discovery");

        expect(result.hierarchy.parameters.product).toEqual({
            value: "Motor",
            source: "default"
        });

        expect(result.hierarchy.combinations).toHaveLength(5);
    });

    test("returns immutable consolidated execution parameters", () => {
        const result = resolve(validInputs);

        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.hierarchy)).toBe(true);
        expect(Object.isFrozen(result.hierarchy.parameters)).toBe(true);
        expect(Object.isFrozen(result.hierarchy.combinations)).toBe(true);
        expect(Object.isFrozen(result.environment)).toBe(true);
        expect(Object.isFrozen(result.browser)).toBe(true);
        expect(Object.isFrozen(result.mode)).toBe(true);
    });

    test("preserves authoritative execution configuration", () => {
        expect(Object.isFrozen(executionConfig)).toBe(true);

        expect(Object.isFrozen(executionConfig.mandatoryHierarchyParameters)).toBe(true);

        expect(Object.isFrozen(executionConfig.hierarchyDefaults)).toBe(true);
    });

    test("preserves native error behaviour and original cause", () => {
        const cause = new Error("Underlying failure");

        const error = new FrameworkError({
            category: "initialization",
            code: "TEST_FRAMEWORK_ERROR",
            message: "Framework initialization failed.",
            cause
        });

        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(FrameworkError);
        expect(error.name).toBe("FrameworkError");
        expect(error.cause).toBe(cause);
        expect(error.stack).toBeDefined();
    });

    test("copies and freezes framework error details", () => {
        const details = {
            parameter: "browser"
        };

        const error = new FrameworkError({
            category: "validation",
            code: "TEST_VALIDATION_ERROR",
            message: "Invalid parameter.",
            details
        });

        details.parameter = "environment";

        expect(error.details.parameter).toBe("browser");
        expect(Object.isFrozen(error.details)).toBe(true);
    });
});
