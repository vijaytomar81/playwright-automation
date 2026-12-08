import { expect, test } from "@playwright/test";

import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { executionConfig } from "@config/execution/execution.config";

import { resolveHierarchy } from "@framework/execution/parameters/hierarchy-resolver";

import type { HierarchyResolutionOptions } from "@framework/execution/parameters/hierarchy-resolver";

import type { RawHierarchyParameters } from "@framework/execution/parameters/parameter.types";

/**
 * Resolve hierarchy using the authoritative configuration.
 *
 * Individual tests can override resolution policies without
 * modifying shared configuration.
 */
function resolve(
    explicit: RawHierarchyParameters = {},
    overrides: Partial<HierarchyResolutionOptions> = {}
) {
    return resolveHierarchy({
        explicit,
        environment: {},
        defaults: executionConfig.hierarchyDefaults,
        mandatory: executionConfig.mandatoryHierarchyParameters,
        configuration: hierarchyConfig,
        hierarchyRequired: true,
        ...overrides
    });
}

test.describe("Hierarchy parameter resolution", () => {
    test("resolves all configured hierarchy combinations", () => {
        const result = resolve(
            {},
            {
                hierarchyRequired: false
            }
        );

        expect(result.combinations).toHaveLength(20);
        expect(result.parameters).toEqual({});

        const identities = result.combinations.map(
            ({ business, brand, product, channel }) => `${business}/${brand}/${product}/${channel}`
        );

        expect(new Set(identities).size).toBe(20);
    });

    test("resolves Allianz AZO across optional parameters", () => {
        const result = resolve({
            business: "Allianz",
            brand: "AZO"
        });

        expect(result.combinations).toHaveLength(10);
        expect(result.parameters.product).toBeUndefined();
        expect(result.parameters.channel).toBeUndefined();
    });

    test("normalizes whitespace and case", () => {
        const result = resolve({
            business: " allianz ",
            brand: " azo ",
            product: " motor ",
            channel: " goco "
        });

        expect(result.combinations).toEqual([
            {
                business: "Allianz",
                brand: "AZO",
                product: "Motor",
                channel: "GoCo"
            }
        ]);
    });

    test("expands PCW into actual configured channels", () => {
        const result = resolve({
            business: "Allianz",
            brand: "AZO",
            product: "Motor",
            channel: "pcw"
        });

        expect(result.parameters.channel?.value).toBe("PCW");

        expect(result.combinations.map(({ channel }) => channel).sort()).toEqual([
            "CNF",
            "CTM",
            "GoCo",
            "MSM"
        ]);
    });

    test("supports channel selection without product selection", () => {
        const result = resolve({
            business: "Allianz",
            brand: "AZO",
            channel: "PCW"
        });

        expect(result.combinations).toHaveLength(8);
        expect(result.parameters.product).toBeUndefined();
    });

    test("resolves Partnership direct channel combinations", () => {
        const result = resolve({
            business: "Partnership",
            brand: "AUDI"
        });

        expect(result.combinations).toEqual([
            {
                business: "Partnership",
                brand: "AUDI",
                product: "Motor",
                channel: "DJ"
            }
        ]);
    });

    test("gives explicit inputs precedence over environment inputs", () => {
        const result = resolve(
            {
                business: "Allianz",
                brand: "AZO"
            },
            {
                environment: {
                    business: "Partnership",
                    brand: "AUDI",
                    product: "Motor"
                }
            }
        );

        expect(result.parameters.business).toEqual({
            value: "Allianz",
            source: "explicit"
        });

        expect(result.parameters.brand).toEqual({
            value: "AZO",
            source: "explicit"
        });

        expect(result.parameters.product).toEqual({
            value: "Motor",
            source: "environment"
        });
    });

    test("uses environment inputs before optional defaults", () => {
        const result = resolve(
            {},
            {
                environment: {
                    business: "Allianz",
                    brand: "AZO",
                    product: "Home"
                },
                defaults: {
                    product: "Motor",
                    channel: "DJ"
                }
            }
        );

        expect(result.parameters.product).toEqual({
            value: "Home",
            source: "environment"
        });

        expect(result.parameters.channel).toEqual({
            value: "DJ",
            source: "default"
        });

        expect(result.combinations).toHaveLength(1);
    });

    test("rejects missing mandatory business", () => {
        expect(() =>
            resolve({
                brand: "AZO"
            })
        ).toThrow(/Mandatory hierarchy parameter 'business'/);
    });

    test("rejects missing mandatory brand", () => {
        expect(() =>
            resolve({
                business: "Allianz"
            })
        ).toThrow(/Mandatory hierarchy parameter 'brand'/);
    });

    test("does not satisfy mandatory parameters using defaults", () => {
        expect(() =>
            resolve(
                {},
                {
                    defaults: {
                        business: "Allianz",
                        brand: "AZO"
                    }
                }
            )
        ).toThrow(/Mandatory hierarchy parameter 'business'/);
    });

    test("supports independently configurable mandatory parameters", () => {
        expect(() =>
            resolve(
                {
                    business: "Allianz",
                    brand: "AZO"
                },
                {
                    mandatory: {
                        ...executionConfig.mandatoryHierarchyParameters,
                        product: true
                    }
                }
            )
        ).toThrow(/Mandatory hierarchy parameter 'product'/);
    });

    test("supports lower-level selection when parent is optional", () => {
        const result = resolve(
            {
                brand: "AZO"
            },
            {
                mandatory: {
                    ...executionConfig.mandatoryHierarchyParameters,
                    business: false
                }
            }
        );

        expect(result.parameters.business).toBeUndefined();
        expect(result.combinations).toHaveLength(10);
    });

    test("rejects unsupported business values", () => {
        expect(() =>
            resolve({
                business: "Unknown",
                brand: "AZO"
            })
        ).toThrow(/Invalid business selection/);
    });

    test("rejects unsupported multiple-value input", () => {
        expect(() =>
            resolve({
                business: "Allianz",
                brand: "AZO,BRI"
            })
        ).toThrow(/Invalid brand selection/);
    });

    test("rejects blank explicit input without silent fallback", () => {
        expect(() =>
            resolve(
                {
                    business: " ",
                    brand: "AZO"
                },
                {
                    environment: {
                        business: "Allianz"
                    }
                }
            )
        ).toThrow(/Invalid business selection/);
    });

    test("rejects incompatible business and brand", () => {
        expect(() =>
            resolve({
                business: "Allianz",
                brand: "AUDI"
            })
        ).toThrow(/Configured ownership: Partnership \/ AUDI/);
    });

    test("rejects incompatible brand and product", () => {
        expect(() =>
            resolve({
                business: "Allianz",
                brand: "BRI",
                product: "Home"
            })
        ).toThrow(/Valid alternatives: Motor/);
    });

    test("rejects incompatible channel groups", () => {
        expect(() =>
            resolve({
                business: "Partnership",
                brand: "AUDI",
                channel: "PCW"
            })
        ).toThrow(/Valid alternatives: DJ/);
    });

    test("returns immutable resolved hierarchy information", () => {
        const result = resolve({
            business: "Allianz",
            brand: "AZO"
        });

        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.parameters)).toBe(true);
        expect(Object.isFrozen(result.parameters.business)).toBe(true);
        expect(Object.isFrozen(result.parameters.brand)).toBe(true);
        expect(Object.isFrozen(result.combinations)).toBe(true);

        expect(result.combinations.every((combination) => Object.isFrozen(combination))).toBe(true);
    });

    test("supports configuration-driven hierarchy extensions", () => {
        const result = resolve(
            {
                business: "ExampleBusiness",
                brand: "ExampleBrand"
            },
            {
                configuration: {
                    businesses: {
                        ExampleBusiness: {
                            ExampleBrand: {
                                ExampleProduct: ["ExampleChannel"]
                            }
                        }
                    },
                    channelGroups: {}
                }
            }
        );

        expect(result.combinations).toEqual([
            {
                business: "ExampleBusiness",
                brand: "ExampleBrand",
                product: "ExampleProduct",
                channel: "ExampleChannel"
            }
        ]);
    });
});
