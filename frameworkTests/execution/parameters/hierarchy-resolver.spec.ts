import { expect, test } from "@playwright/test";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import {
    resolveHierarchy,
    buildHierarchyCombinations
} from "@framework/execution/parameters/hierarchy-resolver";
import type { HierarchyConfiguration } from "@config/execution/execution.types";

const config = (
    levels: HierarchyConfiguration["levels"],
    tree: HierarchyConfiguration["tree"],
    groups: HierarchyConfiguration["groups"] = {}
): HierarchyConfiguration => ({ levels, tree, groups });
const resolve = (
    configuration: HierarchyConfiguration,
    explicit: Readonly<Record<string, string>> = {},
    environment: Readonly<Record<string, string>> = {},
    defaults: Readonly<Record<string, string>> = {},
    hierarchyRequired = true
) => resolveHierarchy({ explicit, environment, defaults, configuration, hierarchyRequired });

test.describe("Generic hierarchy parameter resolution", () => {
    test("derives all existing Allianz combinations from nested configuration", () => {
        const result = resolve(hierarchyConfig, {}, {}, {}, false);
        expect(result.levels).toEqual(["business", "brand", "product", "channel"]);
        expect(result.combinations).toHaveLength(20);
    });

    test("normalizes configured values without changing canonical spelling", () => {
        const result = resolve(hierarchyConfig, {
            business: " allianz ",
            brand: " azo ",
            product: " motor ",
            channel: " goco "
        });
        expect(result.combinations).toEqual([
            { business: "Allianz", brand: "AZO", product: "Motor", channel: "GoCo" }
        ]);
    });

    test("expands the Allianz PCW channel group to actual configured channels", () => {
        const result = resolve(hierarchyConfig, {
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

    test("filters by channel group without requiring an optional product", () => {
        const result = resolve(hierarchyConfig, {
            business: "Allianz",
            brand: "AZO",
            channel: "PCW"
        });
        expect(result.parameters.product).toBeUndefined();
        expect(result.combinations).toHaveLength(8);
    });

    test("preserves Partnership direct-channel combinations", () => {
        expect(
            resolve(hierarchyConfig, { business: "Partnership", brand: "AUDI" }).combinations
        ).toEqual([{ business: "Partnership", brand: "AUDI", product: "Motor", channel: "DJ" }]);
    });

    test("preserves explicit over environment over optional default precedence", () => {
        const result = resolve(
            hierarchyConfig,
            { business: "Allianz" },
            { brand: "AZO", product: "Home" },
            { product: "Motor", channel: "DJ" }
        );
        expect(result.parameters.business).toEqual({ value: "Allianz", source: "explicit" });
        expect(result.parameters.brand).toEqual({ value: "AZO", source: "environment" });
        expect(result.parameters.product).toEqual({ value: "Home", source: "environment" });
        expect(result.parameters.channel).toEqual({ value: "DJ", source: "default" });
        expect(result.combinations).toHaveLength(1);
    });

    test("rejects unsupported, multi-value and blank explicit inputs", () => {
        expect(() => resolve(hierarchyConfig, { business: "Unknown", brand: "AZO" })).toThrow(
            /Invalid business selection/
        );
        expect(() => resolve(hierarchyConfig, { business: "Allianz", brand: "AZO,BRI" })).toThrow(
            /Invalid brand selection/
        );
        expect(() =>
            resolve(hierarchyConfig, { business: " ", brand: "AZO" }, { business: "Allianz" })
        ).toThrow(/Invalid business selection/);
    });

    test("enforces each configured required level without using defaults", () => {
        const banking = config(
            [
                { name: "sector", required: true },
                { name: "line", required: false }
            ],
            { Banking: ["Loans"] }
        );
        expect(() => resolve(banking, {}, {}, { sector: "Banking" })).toThrow(
            /Mandatory hierarchy parameter 'sector'/
        );
        expect(resolve(banking, { sector: "Banking" }).combinations).toEqual([
            { sector: "Banking", line: "Loans" }
        ]);
    });

    test("supports arbitrary hierarchy depth and input names", () => {
        const retail = config(
            [
                { name: "banner", required: true },
                { name: "department", required: false },
                { name: "region", required: false }
            ],
            { Retail: { Grocery: ["North", "South"] } }
        );
        expect(resolve(retail, { banner: "retail", region: "south" }).combinations).toEqual([
            { banner: "Retail", department: "Grocery", region: "South" }
        ]);
    });

    test("supports zero hierarchy levels", () => {
        expect(resolve(config([], {}), {}, {}, {}, true).combinations).toEqual([{}]);
    });

    test("allows optional parent levels to be omitted while retaining lower-level filtering", () => {
        const optionalParent = config(
            [
                { name: "organization", required: false },
                { name: "market", required: true }
            ],
            { Bank: ["North", "South"], Retail: ["North"] }
        );
        const result = resolve(optionalParent, { market: "North" });
        expect(result.parameters.organization).toBeUndefined();
        expect(result.combinations).toHaveLength(2);
    });

    test("returns immutable resolved hierarchy and combination records", () => {
        const result = resolve(hierarchyConfig, { business: "Allianz", brand: "AZO" });
        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.parameters)).toBe(true);
        expect(Object.isFrozen(result.parameters.business)).toBe(true);
        expect(Object.isFrozen(result.combinations)).toBe(true);
        expect(result.combinations.every(Object.isFrozen)).toBe(true);
    });

    test("expands a configured group on any hierarchy level", () => {
        const grouped = config(
            [
                { name: "tenant", required: true },
                { name: "region", required: false }
            ],
            { Bank: ["North", "South"] },
            { region: { National: ["North", "South"] } }
        );
        const result = resolve(grouped, { tenant: "Bank", region: "National" });
        expect(result.combinations).toHaveLength(2);
        expect(result.parameters.region?.value).toBe("National");
    });

    test("rejects unsupported, conflicting and malformed configurations", () => {
        const basic = config([{ name: "tenant", required: true }], ["One"]);
        expect(() => resolve(basic, { tenant: "Unknown" })).toThrow(/Invalid tenant selection/);
        expect(() =>
            resolve(
                config(
                    [
                        { name: "tenant", required: true },
                        { name: "tenant", required: false }
                    ],
                    { Example: { Child: ["One"] } },
                    {}
                ),
                {},
                {},
                {},
                false
            )
        ).toThrow(/unique/);
        expect(() =>
            buildHierarchyCombinations(
                config([{ name: "tenant", required: true }], { Example: { Child: ["One"] } })
            )
        ).toThrow(/depth/);
        expect(() =>
            buildHierarchyCombinations(
                config([{ name: "tenant", required: true }], ["One"], {
                    unknown: { Group: ["One"] }
                })
            )
        ).toThrow(/unknown level/);
    });

    test("rejects invalid hierarchy relationships", () => {
        expect(() => resolve(hierarchyConfig, { business: "Allianz", brand: "AUDI" })).toThrow(
            /incompatible/
        );
    });
});
