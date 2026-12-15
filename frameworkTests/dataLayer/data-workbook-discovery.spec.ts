import path from "node:path";
import { expect, test } from "@playwright/test";

import { dataConfig } from "@config/execution/data.config";
import type { DataWorkbookDiscoveryConfiguration } from "@data/types/data-discovery.types";
import {
    resolveDataWorkbookRule,
    resolveDataWorkbookTargets,
    resolveDataWorksheetName,
    validateDataWorksheetNameCollisions
} from "@data/utils/data-workbook-discovery";
import { resolveDataHierarchyScopes } from "@data/utils/hierarchy-channels";

test.describe("config-driven data workbook discovery", () => {
    test("expects one AZO Motor workbook containing its channel worksheets", () => {
        const scope = requireScope({ business: "Allianz", brand: "AZO", product: "Motor" });
        const targets = resolveDataWorkbookTargets("/input", scope);

        expect(targets).toHaveLength(1);
        expect(targets[0].rule.id).toBe("azo-product-workbook");
        expect(targets[0].workbookPath).toBe(
            path.resolve("/input/Allianz/AZO/AZO_Motor_TestData.xlsx")
        );
        expect(targets[0].channels).toEqual(scope.channels);
        expect(
            targets[0].channels.map((channel) =>
                resolveDataWorksheetName(targets[0].rule, scope, channel)
            )
        ).toEqual(scope.channels);
    });

    test("expects one BRI workbook for every product and channel", () => {
        const scope = requireScope({ business: "Allianz", brand: "BRI", product: "Motor" });
        const targets = resolveDataWorkbookTargets("/input", scope);

        expect(targets).toHaveLength(scope.channels.length);
        expect(targets.every(({ rule }) => rule.id === "bri-channel-workbooks")).toBe(true);
        expect(targets.map(({ workbookPath }) => path.basename(workbookPath)).sort()).toEqual(
            scope.channels.map((channel) => `BRI_Motor_${channel}_TestData.xlsx`).sort()
        );
        expect(targets.every(({ channels }) => channels.length === 1)).toBe(true);
    });

    test("reports six expected workbooks for Allianz Motor across AZO and BRI", () => {
        const scopes = resolveDataHierarchyScopes({ business: "Allianz", product: "Motor" });
        const expectedPaths = new Set(
            scopes.flatMap((scope) =>
                resolveDataWorkbookTargets("/input", scope).map(({ workbookPath }) => workbookPath)
            )
        );

        expect(expectedPaths.size).toBe(6);
    });

    test("expects one Partnership workbook with a worksheet named for each brand", () => {
        const scopes = resolveDataHierarchyScopes({ business: "Partnership" });
        const paths = new Set(
            scopes.flatMap((scope) =>
                resolveDataWorkbookTargets("/input", scope).map(({ workbookPath }) => workbookPath)
            )
        );

        expect(paths).toEqual(
            new Set([path.resolve("/input/Partnership/Partnership_TestData.xlsx")])
        );
        for (const scope of scopes) {
            const rule = resolveDataWorkbookRule(scope, scope.channels[0]);
            expect(resolveDataWorksheetName(rule, scope, "DJ")).toBe(scope.brand);
        }
        expect(() => validateDataWorksheetNameCollisions("/input", scopes)).not.toThrow();
    });

    test("rejects a brand-only worksheet when another channel maps to it", () => {
        const scope = requireScope({
            business: "Partnership",
            brand: "AUDI",
            product: "Motor"
        });
        const scopes = [Object.freeze({ ...scope, channels: Object.freeze(["DJ", "CTM"]) })];

        expect(() => validateDataWorksheetNameCollisions("/input", scopes)).toThrow(
            "maps to both Partnership/AUDI/Motor/DJ and Partnership/AUDI/Motor/CTM"
        );
    });

    test("falls back to the configured default rule for unmatched hierarchy values", () => {
        const workbookDiscovery = dataConfig.dataWorkbookDiscovery;
        const fallback = workbookDiscovery.rules.find(
            ({ id }) => id === workbookDiscovery.defaultRuleId
        );
        expect(fallback?.id).toBe("product-workbook");
        expect(
            resolveDataWorkbookRule(
                { business: "Other", brand: "Brand", product: "Motor", channels: ["DJ"] },
                "DJ"
            ).id
        ).toBe("product-workbook");
    });

    test("rejects a rule whose workbook path conflicts with its declared scope", () => {
        const invalidConfiguration: DataWorkbookDiscoveryConfiguration = {
            defaultRuleId: "business-file",
            rules: [
                {
                    id: "business-file",
                    when: { business: "Partnership" },
                    workbookScope: "business",
                    workbookPath: "{business}/{brand}_{product}_{channel}_TestData.xlsx",
                    worksheetName: "{brand}_{product}_{channel}"
                }
            ],
            outputDataFileName: "{brand}_{product}_{channel}_TestData.json"
        };

        expect(() =>
            resolveDataWorkbookRule(
                { business: "Partnership", brand: "AUDI", product: "Motor", channels: ["DJ"] },
                "DJ",
                invalidConfiguration
            )
        ).toThrow("path inconsistent with its 'business' scope");
    });
});

function requireScope(selection: Readonly<Record<string, string>>) {
    const scope = resolveDataHierarchyScopes(selection)[0];
    if (!scope) throw new Error("Expected a matching configured hierarchy scope.");
    return scope;
}
