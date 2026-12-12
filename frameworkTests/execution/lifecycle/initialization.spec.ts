import {
    automationDiscoveryRequirements,
    resolveOperationRequirements,
    validateExecutionParameters
} from "@framework/execution/parameters/parameter-resolver";

import path from "node:path";

import { test, expect } from "@playwright/test";

import { browserConfig } from "@config/execution/browser.config";

import {
    readConfigurationContext,
    readRunContext
} from "@framework/execution/context/context-propagation";

import {
    collectEnvironmentParameters,
    collectExecutionInputs,
    initializeConfiguration,
    initializeExecution
} from "@framework/execution/lifecycle/initialize-execution";

import type { ParameterResolutionRequirements } from "@framework/execution/parameters/parameter.types";

const projectRoot = path.resolve("verification-project");

const frameworkRequirements: ParameterResolutionRequirements = Object.freeze({
    hierarchyRequired: false,
    environmentRequired: false
});

const automationRequirements: ParameterResolutionRequirements = Object.freeze({
    hierarchyRequired: true,
    environmentRequired: true
});

test.describe("Execution parameter collection", () => {
    test("Collects supported environment parameters", () => {
        const parameters = collectEnvironmentParameters({
            BUSINESS: "Allianz",
            BRAND: "AZO",
            PRODUCT: "Motor",
            CHANNEL: "DJ",
            ENVIRONMENT: "TEST",
            BROWSER: "firefox",
            EXECUTION_MODE: "discovery",
            REPEAT: "3",
            GENERATE_DATA: "true"
        });
        expect(parameters).toEqual({
            business: "Allianz",
            brand: "AZO",
            product: "Motor",
            channel: "DJ",
            environment: "TEST",
            browser: "firefox",
            mode: "discovery",
            repeat: "3",
            generateData: "true"
        });
    });

    test("Excludes unrelated environment variables", () => {
        const parameters = collectEnvironmentParameters({
            BROWSER: "firefox",
            GENERATE_DATA: "false",
            UNRELATED_SETTING: "excluded",
            VERIFICATION_SECRET: "synthetic-secret"
        });
        expect(parameters.browser).toBe("firefox");
        expect(parameters.generateData).toBe("false");
        expect(JSON.stringify(parameters)).not.toContain("synthetic-secret");
        expect(parameters).not.toHaveProperty("UNRELATED_SETTING");
    });

    test("Preserves raw values before normalization", () => {
        const parameters = collectEnvironmentParameters({
            BROWSER: " FIREFOX ",
            BUSINESS: " allianz ",
            CHANNEL: "",
            REPEAT: " 3 "
        });
        expect(parameters.browser).toBe(" FIREFOX ");
        expect(parameters.business).toBe(" allianz ");
        expect(parameters.channel).toBe("");
        expect(parameters.repeat).toBe(" 3 ");
    });

    test("Preserves missing parameters as undefined", () => {
        const parameters = collectEnvironmentParameters({});
        expect(parameters.business).toBeUndefined();
        expect(parameters.environment).toBeUndefined();
        expect(parameters.browser).toBeUndefined();
        expect(parameters.mode).toBeUndefined();
        expect(parameters.repeat).toBeUndefined();
        expect(parameters.generateData).toBeUndefined();
    });

    test("Keeps explicit and environment inputs separate", () => {
        const inputs = collectExecutionInputs(
            {
                browser: "firefox"
            },
            {
                BROWSER: "webkit"
            }
        );
        expect(inputs.explicit.browser).toBe("firefox");
        expect(inputs.environment.browser).toBe("webkit");
    });

    test("Returns immutable parameter snapshots", () => {
        const explicit = {
            browser: "firefox"
        };

        const environment = {
            BROWSER: "webkit"
        };

        const inputs = collectExecutionInputs(explicit, environment);

        explicit.browser = "chromium";
        environment.BROWSER = "chromium";
        expect(inputs.explicit.browser).toBe("firefox");
        expect(inputs.environment.browser).toBe("webkit");
        expect(Object.isFrozen(inputs)).toBe(true);
        expect(Object.isFrozen(inputs.explicit)).toBe(true);
        expect(Object.isFrozen(inputs.environment)).toBe(true);
        expect(Object.isFrozen(explicit)).toBe(false);
        expect(Object.isFrozen(environment)).toBe(false);
    });
});

test.describe("Configuration initialization", () => {
    test("Initializes independent framework configuration", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            environment: {},
            requirements: frameworkRequirements
        });
        expect(context.resolvedParameters.browser).toEqual({
            value: browserConfig.defaultBrowser,
            source: "default"
        });
        expect(context.resolvedParameters.mode.value).toBe("execution");
        expect(context.resolvedParameters.repeat).toEqual({
            value: 1,
            source: "default"
        });
    });

    test("Publishes the initialized configuration context", () => {
        const environment: NodeJS.ProcessEnv = {};

        const context = initializeConfiguration({
            operationScope: "framework",
            environment,
            requirements: frameworkRequirements
        });
        expect(readConfigurationContext(environment)).toEqual(context);
    });

    test("Applies explicit input precedence", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            explicit: {
                browser: "firefox"
            },
            environment: {
                BROWSER: "webkit"
            },
            requirements: frameworkRequirements
        });
        expect(context.resolvedParameters.browser).toEqual({
            value: "firefox",
            source: "explicit"
        });
    });

    test("Initializes a business execution scope", () => {
        const context = initializeConfiguration({
            operationScope: "automation",
            environment: {
                BUSINESS: "Allianz",
                BRAND: "AZO",
                PRODUCT: "Motor",
                CHANNEL: "PCW",
                ENVIRONMENT: "TEST"
            },
            requirements: automationRequirements
        });
        expect(context.resolvedParameters.hierarchy.combinations).toHaveLength(4);
        expect(
            context.resolvedParameters.hierarchy.combinations.map(
                (combination) => combination.channel
            )
        ).toEqual(expect.arrayContaining(["CTM", "CNF", "GoCo", "MSM"]));
        expect(context.resolvedParameters.environment?.value).toBe("TEST");
    });

    test("Preserves the requested discovery mode", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            environment: {
                EXECUTION_MODE: " DISCOVERY "
            },
            requirements: frameworkRequirements
        });
        expect(context.resolvedParameters.mode).toEqual({
            value: "discovery",
            source: "environment"
        });
    });

    test("Does not assign run identity during configuration initialization", () => {
        const environment: NodeJS.ProcessEnv = {};

        const configuration = initializeConfiguration({
            operationScope: "framework",
            environment,
            requirements: frameworkRequirements
        });
        expect(configuration).not.toHaveProperty("identity");
        expect(configuration).not.toHaveProperty("artifacts");
        expect(readConfigurationContext(environment)).toEqual(configuration);
        expect(readRunContext(environment)).toBeUndefined();
    });

    test("Does not publish context after failed initialization", () => {
        const environment: NodeJS.ProcessEnv = {
            ENVIRONMENT: "unsupported-environment"
        };
        expect(() =>
            initializeConfiguration({
                operationScope: "framework",
                environment,
                requirements: frameworkRequirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_ENVIRONMENT"
            })
        );
        expect(readConfigurationContext(environment)).toBeUndefined();
    });

    test("Requires mandatory Business during execution initialization", () => {
        const environment: NodeJS.ProcessEnv = { ENVIRONMENT: "TEST" };
        expect(() =>
            initializeConfiguration({
                operationScope: "automation",
                environment,
                requirements: automationRequirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "MISSING_HIERARCHY_PARAMETER"
            })
        );
        expect(readConfigurationContext(environment)).toBeUndefined();
    });

    test("Does not modify the actual process environment", () => {
        const original = {
            ...process.env
        };

        initializeConfiguration({
            operationScope: "framework",
            environment: {
                BROWSER: "firefox"
            },
            requirements: frameworkRequirements
        });
        expect({
            ...process.env
        }).toEqual(original);
    });
});

test.describe("Strict execution parameter validation", () => {
    test("Accepts valid initialized execution parameters", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            environment: {
                BROWSER: " FIREFOX "
            },
            requirements: frameworkRequirements
        });

        const resolved = validateExecutionParameters(
            context.requestedParameters,
            frameworkRequirements
        );
        expect(resolved).toEqual(context.resolvedParameters);
    });

    test("Rejects invalid browser input after provisional resolution", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            environment: {
                BROWSER: "unsupported-browser"
            },
            requirements: frameworkRequirements
        });
        expect(context.resolvedParameters.browser.value).toBe(browserConfig.defaultBrowser);
        expect(() =>
            validateExecutionParameters(context.requestedParameters, frameworkRequirements)
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_BROWSER"
            })
        );
    });

    test("Rejects invalid explicit browser despite valid environment input", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            explicit: {
                browser: "unsupported-browser"
            },
            environment: {
                BROWSER: "firefox"
            },
            requirements: frameworkRequirements
        });
        expect(() =>
            validateExecutionParameters(context.requestedParameters, frameworkRequirements)
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_BROWSER"
            })
        );
    });

    test("Requires mandatory Business during execution validation", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            environment: { ENVIRONMENT: "TEST" },
            requirements: frameworkRequirements
        });
        expect(() =>
            validateExecutionParameters(context.requestedParameters, automationRequirements)
        ).toThrow(
            expect.objectContaining({
                code: "MISSING_HIERARCHY_PARAMETER"
            })
        );
    });

    test("Preserves the original context during validation", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            environment: {
                BROWSER: "webkit"
            },
            requirements: frameworkRequirements
        });

        const original = JSON.stringify(context);

        validateExecutionParameters(context.requestedParameters, frameworkRequirements);
        expect(JSON.stringify(context)).toBe(original);
    });
});

test.describe("Execution run initialization", () => {
    test("Creates a run context from initialized configuration", () => {
        const environment: NodeJS.ProcessEnv = {};

        const configuration = initializeConfiguration({
            operationScope: "framework",
            environment,
            requirements: frameworkRequirements
        });

        const context = initializeExecution({
            projectRoot,
            configuration,
            requirements: frameworkRequirements
        });
        expect(context.requestedParameters).toEqual(configuration.requestedParameters);
        expect(context.resolvedParameters).toEqual(configuration.resolvedParameters);
        expect(context.identity.runId).toMatch(/^Framework_/);
        expect(context.artifacts.runDirectory).toBe(
            path.join(projectRoot, "reports", context.identity.runId)
        );
        expect(readRunContext(environment)).toBeUndefined();
    });

    test("Rejects invalid browser input during execution initialization", () => {
        const configuration = initializeConfiguration({
            operationScope: "framework",
            environment: {
                BROWSER: "unsupported-browser"
            },
            requirements: frameworkRequirements
        });
        expect(() =>
            initializeExecution({
                projectRoot,
                configuration,
                requirements: frameworkRequirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_BROWSER"
            })
        );
    });

    test("Preserves configuration during run initialization", () => {
        const configuration = initializeConfiguration({
            operationScope: "framework",
            environment: {},
            requirements: frameworkRequirements
        });

        const original = JSON.stringify(configuration);

        initializeExecution({
            projectRoot,
            configuration,
            requirements: frameworkRequirements
        });
        expect(JSON.stringify(configuration)).toBe(original);
    });
});

test.describe("Repeat initialization", () => {
    test("Initializes Repeat from environment", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            environment: {
                REPEAT: "3"
            },
            requirements: frameworkRequirements
        });

        expect(context.resolvedParameters.repeat).toEqual({
            value: 3,
            source: "environment"
        });
    });

    test("Applies explicit Repeat precedence", () => {
        const context = initializeConfiguration({
            operationScope: "framework",
            explicit: {
                repeat: "2"
            },
            environment: {
                REPEAT: "5"
            },
            requirements: frameworkRequirements
        });

        expect(context.resolvedParameters.repeat).toEqual({
            value: 2,
            source: "explicit"
        });
    });

    test("Does not publish configuration after invalid Repeat", () => {
        const environment: NodeJS.ProcessEnv = {
            REPEAT: "0"
        };

        expect(() =>
            initializeConfiguration({
                operationScope: "framework",
                environment,
                requirements: frameworkRequirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_REPEAT"
            })
        );

        expect(readConfigurationContext(environment)).toBeUndefined();
    });
});

test.describe("Approach environment parameter collection", () => {
    test("collects the supplied approach environment value", () => {
        const inputs = collectExecutionInputs(
            {},
            {
                APPROACH: "dataDriven"
            }
        );

        expect(inputs.environment.approach).toBe("dataDriven");
    });

    test("preserves the raw approach value before resolution", () => {
        const inputs = collectExecutionInputs(
            {},
            {
                APPROACH: " DATADRIVEN "
            }
        );

        expect(inputs.environment.approach).toBe(" DATADRIVEN ");
    });

    test("preserves explicit and environment approach inputs", () => {
        const inputs = collectExecutionInputs(
            { approach: "specDriven" },
            { APPROACH: "dataDriven" }
        );

        expect(inputs.explicit.approach).toBe("specDriven");
        expect(inputs.environment.approach).toBe("dataDriven");
    });

    test("preserves an empty supplied approach for validation", () => {
        const inputs = collectExecutionInputs(
            {},
            {
                APPROACH: ""
            }
        );

        expect(inputs.environment.approach).toBe("");
    });

    test("leaves an omitted approach undefined", () => {
        const inputs = collectExecutionInputs({}, {});

        expect(inputs.environment.approach).toBeUndefined();
    });
});

test.describe("Native business discovery validation", () => {
    test("Allows discovery without mandatory business parameters", () => {
        const environment: NodeJS.ProcessEnv = {};

        const context = initializeConfiguration({
            operationScope: "automation",
            environment,
            requirements: automationDiscoveryRequirements
        });

        expect(context.resolvedParameters.hierarchy.parameters).toEqual({});
        expect(context.resolvedParameters.hierarchy.combinations).toHaveLength(20);
        expect(context.resolvedParameters.environment).toBeUndefined();
        expect(readConfigurationContext(environment)).toEqual(context);
        expect(readRunContext(environment)).toBeUndefined();
    });

    test("Supports partial business hierarchy during discovery", () => {
        const context = initializeConfiguration({
            operationScope: "automation",
            environment: {
                BRAND: "AZO"
            },
            requirements: automationDiscoveryRequirements
        });

        expect(context.resolvedParameters.hierarchy.combinations).toHaveLength(10);
        expect(context.resolvedParameters.hierarchy.parameters.business).toBeUndefined();
        expect(context.resolvedParameters.hierarchy.parameters.brand?.value).toBe("AZO");
    });

    test("Rejects invalid supplied hierarchy during discovery", () => {
        expect(() =>
            initializeConfiguration({
                operationScope: "automation",
                environment: {
                    BUSINESS: "unsupported-business"
                },
                requirements: automationDiscoveryRequirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_HIERARCHY_PARAMETER"
            })
        );
    });

    test("Rejects incompatible hierarchy during discovery", () => {
        expect(() =>
            initializeConfiguration({
                operationScope: "automation",
                environment: {
                    BUSINESS: "Allianz",
                    BRAND: "AUDI"
                },
                requirements: automationDiscoveryRequirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_HIERARCHY_RELATIONSHIP"
            })
        );
    });

    test("Rejects invalid supplied environment during discovery", () => {
        expect(() =>
            initializeConfiguration({
                operationScope: "automation",
                environment: {
                    ENVIRONMENT: "unsupported-environment"
                },
                requirements: automationDiscoveryRequirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_ENVIRONMENT"
            })
        );
    });

    test("Allows optional hierarchy levels to be omitted before execution", () => {
        const context = initializeConfiguration({
            operationScope: "automation",
            environment: { BUSINESS: "Allianz", ENVIRONMENT: "TEST" },
            requirements: automationDiscoveryRequirements
        });

        expect(() =>
            validateExecutionParameters(
                context.requestedParameters,
                resolveOperationRequirements(true, "execution")
            )
        ).not.toThrow();
    });

    test("Allows brand omission before execution", () => {
        const context = initializeConfiguration({
            operationScope: "automation",
            environment: {
                BUSINESS: "Allianz",
                ENVIRONMENT: "TEST"
            },
            requirements: automationDiscoveryRequirements
        });

        expect(() =>
            validateExecutionParameters(
                context.requestedParameters,
                resolveOperationRequirements(true, "execution")
            )
        ).not.toThrow();
    });

    test("Enforces mandatory environment before execution", () => {
        const context = initializeConfiguration({
            operationScope: "automation",
            environment: {
                BUSINESS: "Allianz",
                BRAND: "AZO"
            },
            requirements: automationDiscoveryRequirements
        });

        expect(() =>
            validateExecutionParameters(
                context.requestedParameters,
                resolveOperationRequirements(true, "execution")
            )
        ).toThrow(
            expect.objectContaining({
                code: "MISSING_ENVIRONMENT"
            })
        );
    });

    test("Accepts valid business parameters before execution", () => {
        const context = initializeConfiguration({
            operationScope: "automation",
            environment: {
                BUSINESS: "Allianz",
                BRAND: "AZO",
                ENVIRONMENT: "TEST"
            },
            requirements: automationDiscoveryRequirements
        });

        const resolved = validateExecutionParameters(
            context.requestedParameters,
            resolveOperationRequirements(true, "execution")
        );

        expect(resolved).toEqual(context.resolvedParameters);
    });

    test("Preserves strict environment-dependent discovery requirements", () => {
        expect(resolveOperationRequirements(true, "discovery", true)).toEqual(
            automationRequirements
        );
    });
});
