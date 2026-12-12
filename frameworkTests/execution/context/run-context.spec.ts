import path from "node:path";

import { test, expect } from "@playwright/test";

import { browserConfig } from "@config/execution/browser.config";

import {
    createConfigurationContext,
    createRunContext,
    createRunIdentity
} from "@framework/execution/context/run-context";

import { FrameworkError } from "@framework/execution/errors/framework-error";

import type {
    ExecutionParameterInputs,
    ParameterResolutionRequirements
} from "@framework/execution/parameters/parameter.types";

const projectRoot = path.resolve("verification-project");

const frameworkRequirements: ParameterResolutionRequirements = Object.freeze({
    hierarchyRequired: false,
    environmentRequired: false
});

const automationRequirements: ParameterResolutionRequirements = Object.freeze({
    hierarchyRequired: true,
    environmentRequired: true
});

const emptyInputs: ExecutionParameterInputs = Object.freeze({
    explicit: Object.freeze({}),
    environment: Object.freeze({})
});

test.describe("Execution run identity", () => {
    const startedAt = new Date(2026, 11, 8, 15, 30, 45, 123);

    const configuration = createConfigurationContext({
        inputs: emptyInputs,
        operationScope: "framework",
        requirements: frameworkRequirements
    });

    test("Generates a framework run identity using local time", () => {
        const identity = createRunIdentity(configuration, startedAt);
        expect(identity.runId).toBe("Framework_20261208_153045_123");
        expect(identity.startedAt).toBe(startedAt.toISOString());
    });

    test("Generates a business-readable run identity", () => {
        const businessConfiguration = createConfigurationContext({
            inputs: {
                explicit: {
                    business: "Allianz",
                    brand: "AZO",
                    product: "Motor",
                    channel: "DJ",
                    environment: "TEST"
                },
                environment: {}
            },
            operationScope: "automation",
            requirements: automationRequirements
        });

        const identity = createRunIdentity(businessConfiguration, startedAt);
        expect(identity.runId).toBe("Allianz_AZO_Motor_DJ_20261208_153045_123");
    });

    test("Uses level-specific labels for omitted hierarchy parameters", () => {
        const businessConfiguration = createConfigurationContext({
            inputs: {
                explicit: {
                    business: "Allianz",
                    brand: "AZO",
                    environment: "TEST"
                },
                environment: {}
            },
            operationScope: "automation",
            requirements: automationRequirements
        });
        expect(createRunIdentity(businessConfiguration, startedAt).runId).toBe(
            "Allianz_AZO_AllProducts_AllChannels_20261208_153045_123"
        );
    });

    test("Preserves the requested channel group in the run identity", () => {
        const businessConfiguration = createConfigurationContext({
            inputs: {
                explicit: {
                    business: "Allianz",
                    brand: "AZO",
                    product: "Motor",
                    channel: "PCW",
                    environment: "TEST"
                },
                environment: {}
            },
            operationScope: "automation",
            requirements: automationRequirements
        });
        expect(createRunIdentity(businessConfiguration, startedAt).runId).toBe(
            "Allianz_AZO_Motor_PCW_20261208_153045_123"
        );
    });

    test("Produces deterministic candidate identities", () => {
        const first = createRunIdentity(configuration, startedAt);
        const second = createRunIdentity(configuration, startedAt);
        expect(first).toEqual(second);
        expect(first).not.toBe(second);
    });

    test("Returns an immutable run identity", () => {
        expect(Object.isFrozen(createRunIdentity(configuration, startedAt))).toBe(true);
    });
});

test.describe("Execution run context", () => {
    test("Constructs an independent framework run", () => {
        const context = createRunContext({
            projectRoot,
            inputs: emptyInputs,
            operationScope: "framework",
            requirements: frameworkRequirements
        });
        expect(context.resolvedParameters.browser).toEqual({
            value: browserConfig.defaultBrowser,
            source: "default"
        });
        expect(context.resolvedParameters.mode.value).toBe("execution");
        expect(context.resolvedParameters.environment).toBeUndefined();
    });

    test("Constructs a resolved business execution context", () => {
        const context = createRunContext({
            projectRoot,
            inputs: {
                explicit: {
                    business: " allianz ",
                    brand: "azo",
                    product: "motor",
                    channel: "dj",
                    environment: "test",
                    browser: "firefox"
                },
                environment: {}
            },
            operationScope: "automation",
            requirements: automationRequirements
        });
        expect(context.resolvedParameters.hierarchy.combinations).toEqual([
            {
                business: "Allianz",
                brand: "AZO",
                product: "Motor",
                channel: "DJ"
            }
        ]);
        expect(context.resolvedParameters.environment).toEqual({
            value: "TEST",
            source: "explicit"
        });
        expect(context.resolvedParameters.browser).toEqual({
            value: "firefox",
            source: "explicit"
        });
    });

    test("Preserves original requested parameter values", () => {
        const inputs: ExecutionParameterInputs = {
            explicit: {
                browser: " FIREFOX "
            },
            environment: {
                browser: "webkit"
            }
        };

        const context = createRunContext({
            projectRoot,
            inputs,
            operationScope: "framework",
            requirements: frameworkRequirements
        });
        expect(context.requestedParameters).toEqual(inputs);
        expect(context.resolvedParameters.browser).toEqual({
            value: "firefox",
            source: "explicit"
        });
    });

    test("Snapshots inputs without modifying caller-owned objects", () => {
        const explicit = {
            browser: "firefox"
        };

        const environment = {
            browser: "webkit"
        };

        const context = createRunContext({
            projectRoot,
            inputs: {
                explicit,
                environment
            },
            operationScope: "framework",
            requirements: frameworkRequirements
        });

        explicit.browser = "chromium";
        environment.browser = "firefox";
        expect(context.requestedParameters.explicit.browser).toBe("firefox");
        expect(context.requestedParameters.environment.browser).toBe("webkit");
        expect(Object.isFrozen(explicit)).toBe(false);
        expect(Object.isFrozen(environment)).toBe(false);
    });

    test("Returns immutable context and nested values", () => {
        const context = createRunContext({
            projectRoot,
            inputs: emptyInputs,
            operationScope: "framework",
            requirements: frameworkRequirements
        });

        const immutableValues = [
            context,
            context.identity,
            context.requestedParameters,
            context.requestedParameters.explicit,
            context.requestedParameters.environment,
            context.resolvedParameters,
            context.resolvedParameters.browser,
            context.resolvedParameters.mode,
            context.resolvedParameters.hierarchy,
            context.resolvedParameters.hierarchy.parameters,
            context.resolvedParameters.hierarchy.combinations,
            ...context.resolvedParameters.hierarchy.combinations,
            context.artifacts
        ];

        for (const value of immutableValues) {
            expect(Object.isFrozen(value)).toBe(true);
        }
    });

    test("Associates artifact destinations with the run identity", () => {
        const context = createRunContext({
            projectRoot,
            inputs: emptyInputs,
            operationScope: "framework",
            requirements: frameworkRequirements
        });
        expect(context.artifacts.runDirectory).toBe(
            path.join(projectRoot, "reports", context.identity.runId)
        );
    });

    test("Keeps independent run contexts separate", () => {
        const options = {
            projectRoot,
            inputs: emptyInputs,
            operationScope: "framework" as const,
            requirements: frameworkRequirements
        };

        const first = createRunContext(options);
        const second = createRunContext(options);
        expect(first).not.toBe(second);
        expect(first.identity).not.toBe(second.identity);
        expect(first.artifacts).not.toBe(second.artifacts);
        expect(first.resolvedParameters).toEqual(second.resolvedParameters);
    });

    test("Expands a mandatory Business selection to all configured descendants", () => {
        const context = createRunContext({
            projectRoot,
            inputs: {
                explicit: { business: "Allianz", environment: "TEST" },
                environment: {}
            },
            operationScope: "automation",
            requirements: automationRequirements
        });
        expect(context.resolvedParameters.hierarchy.combinations).toHaveLength(15);
        expect(context.identity.runId).toMatch(/^Allianz_AllBrands_AllProducts_AllChannels_/);
    });

    test("Rejects invalid browser input by default", () => {
        const create = () =>
            createRunContext({
                projectRoot,
                inputs: {
                    explicit: {
                        browser: "unsupported-browser"
                    },
                    environment: {}
                },
                operationScope: "framework",
                requirements: frameworkRequirements
            });
        expect(create).toThrow(FrameworkError);
        expect(create).toThrow(
            expect.objectContaining({
                code: "INVALID_BROWSER"
            })
        );
    });

    test("Permits provisional browser fallback during discovery", () => {
        const context = createRunContext({
            projectRoot,
            inputs: {
                explicit: {
                    browser: "unsupported-browser"
                },
                environment: {
                    browser: "firefox"
                }
            },
            operationScope: "framework",
            requirements: frameworkRequirements,
            allowDiscoveryBrowserFallback: true
        });
        expect(context.resolvedParameters.browser).toEqual({
            value: browserConfig.defaultBrowser,
            source: "default"
        });
        expect(context.requestedParameters.explicit.browser).toBe("unsupported-browser");
        expect(context.requestedParameters.environment.browser).toBe("firefox");
    });

    test("Preserves valid browser selection during discovery", () => {
        const context = createRunContext({
            projectRoot,
            inputs: {
                explicit: {
                    browser: " WEBKIT "
                },
                environment: {}
            },
            operationScope: "framework",
            requirements: frameworkRequirements,
            allowDiscoveryBrowserFallback: true
        });
        expect(context.resolvedParameters.browser).toEqual({
            value: "webkit",
            source: "explicit"
        });
    });

    test("Does not bypass environment validation during discovery", () => {
        const create = () =>
            createRunContext({
                projectRoot,
                inputs: {
                    explicit: {
                        environment: "unsupported-environment"
                    },
                    environment: {}
                },
                operationScope: "framework",
                requirements: frameworkRequirements,
                allowDiscoveryBrowserFallback: true
            });
        expect(create).toThrow(
            expect.objectContaining({
                code: "INVALID_ENVIRONMENT"
            })
        );
    });

    test("Does not bypass hierarchy validation during discovery", () => {
        const create = () =>
            createRunContext({
                projectRoot,
                inputs: {
                    explicit: {
                        business: "unsupported-business"
                    },
                    environment: {}
                },
                operationScope: "framework",
                requirements: frameworkRequirements,
                allowDiscoveryBrowserFallback: true
            });
        expect(create).toThrow(
            expect.objectContaining({
                code: "INVALID_HIERARCHY_PARAMETER"
            })
        );
    });
});
