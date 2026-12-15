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
        expect(result.repeat).toEqual({ value: 1, source: "default" });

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

    test("requires the configured mandatory Business hierarchy selection", () => {
        expect(() => resolve({ environment: "UAT" })).toThrow(
            /Mandatory hierarchy parameter 'business' is missing/
        );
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
                defaultRepeat: 4,
                execution: {
                    ...executionConfig,
                    defaultMode: "discovery",
                    defaultApproach: "specDriven",
                    hierarchyDefaults: {
                        product: "Motor"
                    }
                }
            }
        });

        expect(result.browser.value).toBe("firefox");
        expect(result.mode.value).toBe("discovery");
        expect(result.repeat).toEqual({ value: 4, source: "default" });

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
        expect(Object.isFrozen(result.repeat)).toBe(true);
    });

    test("preserves authoritative execution configuration", () => {
        expect(Object.isFrozen(executionConfig)).toBe(true);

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

test.describe("Repeat parameter resolution", () => {
    test("Resolves explicit Repeat", () => {
        const result = resolve({
            ...validInputs,
            repeat: "3"
        });

        expect(result.repeat).toEqual({
            value: 3,
            source: "explicit"
        });
    });

    test("Resolves Repeat from environment input", () => {
        const result = resolve(validInputs, {
            inputs: {
                explicit: validInputs,
                environment: {
                    repeat: "5"
                }
            }
        });

        expect(result.repeat).toEqual({
            value: 5,
            source: "environment"
        });
    });

    test("Gives explicit Repeat precedence over environment", () => {
        const result = resolve(validInputs, {
            inputs: {
                explicit: {
                    ...validInputs,
                    repeat: "2"
                },
                environment: {
                    repeat: "5"
                }
            }
        });

        expect(result.repeat).toEqual({
            value: 2,
            source: "explicit"
        });
    });

    test("Normalizes surrounding whitespace", () => {
        const result = resolve({
            ...validInputs,
            repeat: " 3 "
        });

        expect(result.repeat.value).toBe(3);
    });

    const invalidValues = [
        { label: "zero", value: "0" },
        { label: "negative", value: "-2" },
        { label: "decimal", value: "1.5" },
        { label: "empty", value: "" },
        { label: "whitespace", value: " " },
        { label: "non-numeric", value: "abc" },
        { label: "multiple values", value: "2,3" },
        { label: "scientific notation", value: "1e3" },
        { label: "unsafe integer", value: "9007199254740992" }
    ] as const;

    for (const invalid of invalidValues) {
        test(`Rejects invalid Repeat: ${invalid.label}`, () => {
            expect(() =>
                resolve({
                    ...validInputs,
                    repeat: invalid.value
                })
            ).toThrow(
                expect.objectContaining({
                    category: "validation",
                    code: "INVALID_REPEAT"
                })
            );
        });
    }

    test("Rejects invalid explicit Repeat without silent fallback", () => {
        expect(() =>
            resolve(validInputs, {
                inputs: {
                    explicit: {
                        ...validInputs,
                        repeat: "0"
                    },
                    environment: {
                        repeat: "3"
                    }
                }
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_REPEAT",
                details: {
                    source: "explicit"
                }
            })
        );
    });

    test("Rejects invalid environment Repeat", () => {
        expect(() =>
            resolve(validInputs, {
                inputs: {
                    explicit: validInputs,
                    environment: {
                        repeat: "-1"
                    }
                }
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_REPEAT",
                details: {
                    source: "environment"
                }
            })
        );
    });
});

test.describe("Test approach parameter resolution", () => {
    const requirements = {
        hierarchyRequired: false,
        environmentRequired: false
    };

    test("defaults to specDriven", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: {},
                environment: {}
            },
            requirements
        });

        expect(resolved.approach).toEqual({
            value: "specDriven",
            source: "default"
        });
    });

    test("resolves approach from environment input", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: {},
                environment: { approach: "dataDriven" }
            },
            requirements
        });

        expect(resolved.approach).toEqual({
            value: "dataDriven",
            source: "environment"
        });
    });

    test("explicit approach takes precedence over environment", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: { approach: "specDriven" },
                environment: { approach: "dataDriven" }
            },
            requirements
        });

        expect(resolved.approach).toEqual({
            value: "specDriven",
            source: "explicit"
        });
    });

    for (const [input, expected] of [
        [" SPECDRIVEN ", "specDriven"],
        [" DATADRIVEN ", "dataDriven"],
        ["SpecDriven", "specDriven"],
        ["DataDriven", "dataDriven"]
    ]) {
        test(`normalizes approach ${JSON.stringify(input)}`, () => {
            const resolved = resolveParameters({
                inputs: {
                    explicit: { approach: input },
                    environment: {}
                },
                requirements
            });

            expect(resolved.approach.value).toBe(expected);
        });
    }

    for (const input of ["", "   ", "invalid", "specDriven,dataDriven", "specDriven dataDriven"]) {
        test(`rejects approach ${JSON.stringify(input)}`, () => {
            expect(() =>
                resolveParameters({
                    inputs: {
                        explicit: { approach: input },
                        environment: {}
                    },
                    requirements
                })
            ).toThrow(
                expect.objectContaining({
                    code: "INVALID_APPROACH"
                })
            );
        });
    }

    test("rejects invalid explicit approach without fallback", () => {
        expect(() =>
            resolveParameters({
                inputs: {
                    explicit: { approach: "invalid" },
                    environment: { approach: "dataDriven" }
                },
                requirements
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_APPROACH"
            })
        );
    });

    test("resolves approach independently of execution mode", () => {
        for (const mode of ["discovery", "execution"]) {
            const resolved = resolveParameters({
                inputs: {
                    explicit: {
                        mode,
                        approach: "dataDriven"
                    },
                    environment: {}
                },
                requirements
            });

            expect(resolved.mode.value).toBe(mode);
            expect(resolved.approach.value).toBe("dataDriven");
        }
    });

    test("preserves resolved approach immutability", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: { approach: "dataDriven" },
                environment: {}
            },
            requirements
        });

        expect(Object.isFrozen(resolved.approach)).toBe(true);
    });
});

test.describe("Configured test approach defaults", () => {
    const requirements = {
        hierarchyRequired: false,
        environmentRequired: false
    };

    test("uses the centrally configured default approach", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: {},
                environment: {}
            },
            requirements
        });

        expect(resolved.approach.value).toBe("specDriven");
        expect(resolved.approach.source).toBe("default");
    });

    test("environment approach overrides the configured default", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: {},
                environment: {
                    approach: "dataDriven"
                }
            },
            requirements
        });

        expect(resolved.approach.value).toBe("dataDriven");
        expect(resolved.approach.source).toBe("environment");
    });
});

test.describe("Custom approach configuration", () => {
    const requirements = {
        hierarchyRequired: false,
        environmentRequired: false
    };

    test("supports a custom default approach", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: {},
                environment: {}
            },
            requirements,
            configuration: {
                hierarchy: hierarchyConfig,
                environment: environmentConfig,
                browser: browserConfig,
                execution: {
                    ...executionConfig,
                    defaultApproach: "dataDriven"
                },
                defaultRepeat: 1
            }
        });

        expect(resolved.approach).toEqual({
            value: "dataDriven",
            source: "default"
        });
    });

    test("rejects an invalid configured default approach", () => {
        expect(() =>
            resolveParameters({
                inputs: {
                    explicit: {},
                    environment: {}
                },
                requirements,
                configuration: {
                    hierarchy: hierarchyConfig,
                    environment: environmentConfig,
                    browser: browserConfig,
                    execution: {
                        ...executionConfig,
                        defaultApproach: "invalid" as never
                    },
                    defaultRepeat: 1
                }
            })
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_DEFAULT_APPROACH"
            })
        );
    });
});

test.describe("GENERATE_DATA parameter resolution", () => {
    const requirements = { hierarchyRequired: false, environmentRequired: false };

    test("defaults to reuse-or-generate and reports the default source", () => {
        const resolved = resolveParameters({
            inputs: { explicit: {}, environment: {} },
            requirements
        });

        expect(resolved.generateData).toEqual({ value: "reuseOrGenerate", source: "default" });
    });

    test("resolves and normalizes explicit and environment values", () => {
        const explicit = resolveParameters({
            inputs: {
                explicit: { approach: "specDriven", generateData: " TRUE " },
                environment: { generateData: "false" }
            },
            requirements
        });
        expect(explicit.generateData).toEqual({ value: "generate", source: "explicit" });

        const environment = resolveParameters({
            inputs: {
                explicit: { approach: "specDriven" },
                environment: { generateData: " FALSE " }
            },
            requirements
        });
        expect(environment.generateData).toEqual({ value: "reuse", source: "environment" });
    });

    test("rejects invalid explicit input without environment fallback", () => {
        expect(() =>
            resolveParameters({
                inputs: {
                    explicit: { approach: "specDriven", generateData: "yes" },
                    environment: { generateData: "true" }
                },
                requirements
            })
        ).toThrow(expect.objectContaining({ code: "INVALID_GENERATE_DATA" }));
    });

    test("rejects unsupported values", () => {
        for (const generateData of ["", "yes", "1", "true,false"]) {
            expect(() =>
                resolveParameters({
                    inputs: { explicit: { approach: "specDriven", generateData }, environment: {} },
                    requirements
                })
            ).toThrow(expect.objectContaining({ code: "INVALID_GENERATE_DATA" }));
        }
    });

    test("allows generation independently of the selected approach", () => {
        const resolved = resolveParameters({
            inputs: { explicit: { approach: "specDriven", generateData: "true" }, environment: {} },
            requirements
        });

        expect(resolved.generateData).toEqual({ value: "generate", source: "explicit" });
    });

    test("rejects an unsupported configured default policy", () => {
        expect(() =>
            resolveParameters({
                inputs: { explicit: { approach: "dataDriven" }, environment: {} },
                requirements,
                configuration: {
                    hierarchy: hierarchyConfig,
                    environment: environmentConfig,
                    browser: browserConfig,
                    execution: { ...executionConfig, defaultGenerateData: "invalid" as never },
                    defaultRepeat: 1
                }
            })
        ).toThrow(expect.objectContaining({ code: "INVALID_DEFAULT_GENERATE_DATA_POLICY" }));
    });
});

test.describe("dataMode parameter resolution", () => {
    const requirements = { hierarchyRequired: false, environmentRequired: false };

    test("defaults to formBasedData", () => {
        const resolved = resolveParameters({
            inputs: { explicit: {}, environment: {} },
            requirements
        });
        expect(resolved.dataMode).toEqual({ value: "formBasedData", source: "default" });
    });

    test("normalizes data mode and gives explicit input precedence", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: { dataMode: " TOOLBASEDDATA " },
                environment: { dataMode: "formBasedData" }
            },
            requirements
        });
        expect(resolved.dataMode).toEqual({ value: "toolBasedData", source: "explicit" });
    });

    test("uses DATA_MODE when no explicit data mode is supplied", () => {
        const resolved = resolveParameters({
            inputs: { explicit: {}, environment: { dataMode: "toolBasedData" } },
            requirements
        });
        expect(resolved.dataMode).toEqual({ value: "toolBasedData", source: "environment" });
    });

    test("rejects an unsupported mode without falling back", () => {
        expect(() =>
            resolveParameters({
                inputs: {
                    explicit: { dataMode: "payload" },
                    environment: { dataMode: "toolBasedData" }
                },
                requirements
            })
        ).toThrow(expect.objectContaining({ code: "INVALID_DATA_MODE" }));
    });
});
