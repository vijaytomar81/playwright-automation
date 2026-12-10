import path from "node:path";

import { test, expect } from "@playwright/test";

import {
    serializeRunContext,
    deserializeRunContext,
    publishRunContext,
    readRunContext,
    requireRunContext,
    clearRunContext,
    publishConfigurationContext,
    readConfigurationContext,
    requireConfigurationContext
} from "@framework/execution/context/context-propagation";

import {
    createConfigurationContext,
    createRunContext
} from "@framework/execution/context/run-context";

import { FrameworkError } from "@framework/execution/errors/framework-error";

function createVerificationContext() {
    return createRunContext({
        operationScope: "automation",
        projectRoot: path.resolve("verification-project"),
        inputs: {
            explicit: {
                business: "Allianz",
                brand: "AZO",
                environment: "TEST",
                browser: "firefox",
                repeat: "3",
                approach: "dataDriven"
            },
            environment: {
                browser: "webkit",
                repeat: "5",
                approach: "specDriven"
            }
        },
        requirements: {
            hierarchyRequired: true,
            environmentRequired: true
        }
    });
}

test.describe("Run context serialization", () => {
    test("Serializes the authoritative run context", () => {
        const context = createVerificationContext();

        const serialized = serializeRunContext(context);
        expect(typeof serialized).toBe("string");
        expect(JSON.parse(serialized)).toEqual(context);
    });

    test("Restores the serialized run context", () => {
        const context = createVerificationContext();

        const restored = deserializeRunContext(serializeRunContext(context));
        expect(restored).toEqual(context);
        expect(restored.operationScope).toBe("automation");
        expect(restored).not.toBe(context);
    });

    test("Preserves run identity and artifact destinations", () => {
        const context = createVerificationContext();

        const restored = deserializeRunContext(serializeRunContext(context));
        expect(restored.identity).toEqual(context.identity);
        expect(restored.artifacts).toEqual(context.artifacts);
    });

    test("Preserves requested and resolved parameters", () => {
        const context = createVerificationContext();

        const restored = deserializeRunContext(serializeRunContext(context));
        expect(restored.requestedParameters).toEqual(context.requestedParameters);
        expect(restored.resolvedParameters).toEqual(context.resolvedParameters);
        expect(restored.requestedParameters.explicit.repeat).toBe("3");
        expect(restored.requestedParameters.environment.repeat).toBe("5");
        expect(restored.resolvedParameters.repeat).toEqual({
            value: 3,
            source: "explicit"
        });

        expect(restored.requestedParameters.explicit.approach).toBe("dataDriven");
        expect(restored.requestedParameters.environment.approach).toBe("specDriven");
        expect(restored.resolvedParameters.approach).toEqual({
            value: "dataDriven",
            source: "explicit"
        });
    });

    test("Restores runtime immutability after deserialization", () => {
        const restored = deserializeRunContext(serializeRunContext(createVerificationContext()));

        const immutableValues = [
            restored,
            restored.identity,
            restored.requestedParameters,
            restored.requestedParameters.explicit,
            restored.requestedParameters.environment,
            restored.resolvedParameters,
            restored.resolvedParameters.browser,
            restored.resolvedParameters.mode,
            restored.resolvedParameters.repeat,
            restored.resolvedParameters.approach,
            restored.resolvedParameters.environment,
            restored.resolvedParameters.hierarchy,
            restored.resolvedParameters.hierarchy.parameters,
            restored.resolvedParameters.hierarchy.combinations,
            ...Object.values(restored.resolvedParameters.hierarchy.parameters),
            ...restored.resolvedParameters.hierarchy.combinations,
            restored.artifacts
        ];

        for (const value of immutableValues) {
            expect(Object.isFrozen(value)).toBe(true);
        }
    });

    const invalidJsonValues = [
        { label: "empty input", value: "" },
        { label: "incomplete JSON", value: "{" },
        { label: "invalid JSON", value: "not-json" }
    ] as const;

    for (const invalid of invalidJsonValues) {
        test(`Rejects malformed serialization: ${invalid.label}`, () => {
            const deserialize = () => deserializeRunContext(invalid.value);
            expect(deserialize).toThrow(FrameworkError);
            expect(deserialize).toThrow(
                expect.objectContaining({
                    code: "INVALID_SERIALIZED_RUN_CONTEXT"
                })
            );
        });
    }

    const invalidStructures = [
        { label: "null", value: "null" },
        { label: "array", value: "[]" },
        { label: "number", value: "123" },
        { label: "string", value: '"context"' },
        { label: "empty object", value: "{}" },
        {
            label: "incomplete identity",
            value: '{"identity":{"runId":"run-001"}}'
        }
    ] as const;

    for (const invalid of invalidStructures) {
        test(`Rejects invalid context structure: ${invalid.label}`, () => {
            const deserialize = () => deserializeRunContext(invalid.value);
            expect(deserialize).toThrow(FrameworkError);
            expect(deserialize).toThrow(
                expect.objectContaining({
                    code: "INVALID_PROPAGATED_RUN_CONTEXT"
                })
            );
        });
    }
});

test.describe("Run context environment propagation", () => {
    test("Publishes and retrieves the run context", () => {
        const environment: NodeJS.ProcessEnv = {};

        const context = createVerificationContext();

        publishRunContext(context, environment);
        expect(readRunContext(environment)).toEqual(context);
    });

    test("Restores context from an inherited environment snapshot", () => {
        const parentEnvironment: NodeJS.ProcessEnv = {};

        const context = createVerificationContext();

        publishRunContext(context, parentEnvironment);

        const childEnvironment = {
            ...parentEnvironment
        };
        expect(requireRunContext(childEnvironment)).toEqual(context);
    });

    test("Returns undefined when no context has been published", () => {
        const environment: NodeJS.ProcessEnv = {};
        expect(readRunContext(environment)).toBeUndefined();
    });

    test("Rejects missing mandatory run context", () => {
        const environment: NodeJS.ProcessEnv = {};

        const requireContext = () => requireRunContext(environment);
        expect(requireContext).toThrow(FrameworkError);
        expect(requireContext).toThrow(
            expect.objectContaining({
                code: "MISSING_RUN_CONTEXT"
            })
        );
    });

    test("Retrieves the required published context", () => {
        const environment: NodeJS.ProcessEnv = {};

        const context = createVerificationContext();

        publishRunContext(context, environment);
        expect(requireRunContext(environment)).toEqual(context);
    });

    test("Keeps independent environment contexts isolated", () => {
        const firstEnvironment: NodeJS.ProcessEnv = {};
        const secondEnvironment: NodeJS.ProcessEnv = {};

        const first = createVerificationContext();
        const second = createVerificationContext();

        publishRunContext(first, firstEnvironment);
        publishRunContext(second, secondEnvironment);
        expect(requireRunContext(firstEnvironment)).toEqual(first);
        expect(requireRunContext(secondEnvironment)).toEqual(second);
        expect(first).not.toBe(second);
    });

    test("Replaces a previously published context", () => {
        const environment: NodeJS.ProcessEnv = {};

        const first = createVerificationContext();
        const second = createVerificationContext();

        publishRunContext(first, environment);
        publishRunContext(second, environment);
        expect(requireRunContext(environment)).toEqual(second);
    });

    test("Clears the published run context", () => {
        const environment: NodeJS.ProcessEnv = {};

        publishRunContext(createVerificationContext(), environment);

        clearRunContext(environment);
        expect(readRunContext(environment)).toBeUndefined();
    });

    test("Preserves unrelated environment variables", () => {
        const environment: NodeJS.ProcessEnv = {
            BROWSER: "firefox",
            ENVIRONMENT: "TEST",
            UNRELATED_SETTING: "preserve"
        };

        const original = {
            ...environment
        };

        publishRunContext(createVerificationContext(), environment);

        clearRunContext(environment);
        expect(environment).toEqual(original);
    });

    test("Allows repeated context cleanup", () => {
        const environment: NodeJS.ProcessEnv = {};

        publishRunContext(createVerificationContext(), environment);

        clearRunContext(environment);
        clearRunContext(environment);
        expect(readRunContext(environment)).toBeUndefined();
    });

    test("Does not modify the actual process environment", () => {
        const original = {
            ...process.env
        };

        const environment: NodeJS.ProcessEnv = {};

        publishRunContext(createVerificationContext(), environment);

        requireRunContext(environment);

        clearRunContext(environment);
        expect({
            ...process.env
        }).toEqual(original);
    });
});

test.describe("Configuration context propagation", () => {
    function createConfiguration() {
        return createConfigurationContext({
            operationScope: "framework",
            inputs: {
                explicit: { browser: "firefox", repeat: "3", approach: "dataDriven" },
                environment: {}
            },
            requirements: {
                hierarchyRequired: false,
                environmentRequired: false
            }
        });
    }

    test("Publishes and restores configuration context", () => {
        const environment: NodeJS.ProcessEnv = {};
        const configuration = createConfiguration();

        publishConfigurationContext(configuration, environment);
        expect(requireConfigurationContext(environment)).toEqual(configuration);
    });

    test("Keeps configuration context independent of run identity", () => {
        const configuration = createConfiguration();
        expect(configuration).not.toHaveProperty("identity");
        expect(configuration).not.toHaveProperty("artifacts");
    });

    test("Restores immutable configuration context", () => {
        const environment: NodeJS.ProcessEnv = {};

        publishConfigurationContext(createConfiguration(), environment);

        const restored = requireConfigurationContext(environment);
        expect(restored.operationScope).toBe("framework");
        expect(Object.isFrozen(restored)).toBe(true);
        expect(Object.isFrozen(restored.requestedParameters)).toBe(true);
        expect(Object.isFrozen(restored.resolvedParameters)).toBe(true);
        expect(Object.isFrozen(restored.resolvedParameters.approach)).toBe(true);
        expect(restored.resolvedParameters.approach).toEqual({
            value: "dataDriven",
            source: "explicit"
        });
    });

    test("Returns undefined for unpublished configuration", () => {
        expect(readConfigurationContext({})).toBeUndefined();
    });

    test("Rejects missing mandatory configuration context", () => {
        expect(() => requireConfigurationContext({})).toThrow(
            expect.objectContaining({
                code: "MISSING_CONFIGURATION_CONTEXT"
            })
        );
    });

    test("Preserves configuration when clearing execution context", () => {
        const environment: NodeJS.ProcessEnv = {};
        const configuration = createConfiguration();

        publishConfigurationContext(configuration, environment);
        publishRunContext(createVerificationContext(), environment);

        clearRunContext(environment);
        expect(readRunContext(environment)).toBeUndefined();
        expect(requireConfigurationContext(environment)).toEqual(configuration);
    });
});

test.describe("Propagated context consistency", () => {
    test("Rejects inconsistent resolved browser values", () => {
        const context = createVerificationContext();

        const modified = {
            ...context,
            resolvedParameters: {
                ...context.resolvedParameters,
                browser: {
                    value: "chromium",
                    source: "explicit"
                }
            }
        };
        expect(() => deserializeRunContext(JSON.stringify(modified))).toThrow(
            expect.objectContaining({
                code: "INVALID_PROPAGATED_RUN_CONTEXT"
            })
        );
    });

    test("Rejects inconsistent run identities", () => {
        const context = createVerificationContext();

        const modified = {
            ...context,
            identity: {
                ...context.identity,
                runId: "unrelated-run"
            }
        };
        expect(() => deserializeRunContext(JSON.stringify(modified))).toThrow(
            expect.objectContaining({
                code: "INVALID_PROPAGATED_RUN_CONTEXT"
            })
        );
    });

    test("Rejects inconsistent artifact destinations", () => {
        const context = createVerificationContext();

        const modified = {
            ...context,
            artifacts: {
                ...context.artifacts,
                nativeJson: path.resolve("unexpected.json")
            }
        };
        expect(() => deserializeRunContext(JSON.stringify(modified))).toThrow(
            expect.objectContaining({
                code: "INVALID_PROPAGATED_RUN_CONTEXT"
            })
        );
    });
});

test.describe("Repeat context consistency", () => {
    test("Rejects inconsistent resolved Repeat values", () => {
        const context = createVerificationContext();

        const modified = {
            ...context,
            resolvedParameters: {
                ...context.resolvedParameters,
                repeat: {
                    value: 5,
                    source: "explicit"
                }
            }
        };

        expect(() => deserializeRunContext(JSON.stringify(modified))).toThrow(
            expect.objectContaining({
                code: "INVALID_PROPAGATED_RUN_CONTEXT"
            })
        );
    });

    test("Rejects inconsistent resolved Repeat sources", () => {
        const context = createVerificationContext();

        const modified = {
            ...context,
            resolvedParameters: {
                ...context.resolvedParameters,
                repeat: {
                    value: 3,
                    source: "environment"
                }
            }
        };

        expect(() => deserializeRunContext(JSON.stringify(modified))).toThrow(
            expect.objectContaining({
                code: "INVALID_PROPAGATED_RUN_CONTEXT"
            })
        );
    });
});

test.describe("Approach context consistency", () => {
    const invalidApproaches = [
        {
            label: "resolved value",
            approach: {
                value: "specDriven",
                source: "explicit"
            }
        },
        {
            label: "resolved source",
            approach: {
                value: "dataDriven",
                source: "environment"
            }
        }
    ] as const;

    for (const invalid of invalidApproaches) {
        test(`Rejects inconsistent approach ${invalid.label}`, () => {
            const context = createVerificationContext();

            const modified = {
                ...context,
                resolvedParameters: {
                    ...context.resolvedParameters,
                    approach: invalid.approach
                }
            };

            expect(() => deserializeRunContext(JSON.stringify(modified))).toThrow(
                expect.objectContaining({
                    code: "INVALID_PROPAGATED_RUN_CONTEXT"
                })
            );
        });
    }
});
