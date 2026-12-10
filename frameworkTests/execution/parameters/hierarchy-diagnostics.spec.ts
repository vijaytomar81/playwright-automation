import { expect, test } from "@playwright/test";
import { resolveHierarchy } from "@framework/execution/parameters/hierarchy-resolver";
import type { HierarchyConfiguration } from "@config/execution/execution.types";

const configuration: HierarchyConfiguration = {
    levels: [
        { name: "organization", required: true },
        { name: "market", required: false }
    ],
    tree: { Bank: ["North", "South"], Retail: ["North"] },
    groups: {
        market: { Domestic: ["North", "South"], SouthOnly: ["South"] }
    }
};

const resolve = (organization: string, market: string) =>
    resolveHierarchy({
        explicit: { organization, market },
        environment: {},
        defaults: {},
        configuration,
        hierarchyRequired: false
    });

test.describe("Hierarchy group diagnostics", () => {
    test("includes applicable groups in valid alternatives", () => {
        expect(() => resolve("Retail", "SouthOnly")).toThrow(
            expect.objectContaining({
                code: "INVALID_HIERARCHY_RELATIONSHIP",
                details: expect.objectContaining({ validAlternatives: "North, Domestic" })
            })
        );
    });

    test("rejects groups with values outside their configured level", () => {
        expect(() =>
            resolveHierarchy({
                explicit: { organization: "Retail" },
                environment: {},
                defaults: {},
                configuration: {
                    ...configuration,
                    groups: { market: { ...configuration.groups.market, Overseas: ["Elsewhere"] } }
                },
                hierarchyRequired: false
            })
        ).toThrow(expect.objectContaining({ code: "INVALID_HIERARCHY_CONFIGURATION" }));
    });

    test("expands valid groups for canonical combinations", () => {
        expect(resolve("Bank", "Domestic").combinations).toHaveLength(2);
    });
});
