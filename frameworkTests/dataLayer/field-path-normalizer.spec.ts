import { expect, test } from "@playwright/test";

import { normalizeFieldPath, workbookFieldPath } from "@data/utils/field-path-normalizer";
import { schemaPathLabels } from "@data/utils/schema-labels";
import { createTemplateFieldRows } from "@data/utils/template-field-rows";
import { buildExcelTemplate } from "@data/generation/excel-template-generator";
import { homeSchema } from "@data/schemas/home/schema";
import { motorSchema } from "@data/schemas/motor/schema";
import {
    getConfiguredChannelsForScope,
    resolveDataHierarchyScopes
} from "@data/utils/hierarchy-channels";

test.describe("Data Layer workbook field path normalization", () => {
    test("matches business labels to canonical dotted schema paths", () => {
        expect(workbookFieldPath("Test Info", "Scenario Name")).toBe(
            normalizeFieldPath("testInfo.scenarioName")
        );
    });

    test("matches indexed repeated workbook groups to unindexed schema paths", () => {
        expect(workbookFieldPath("Additional Driver 1 / Claims 2", "Damage Type")).toBe(
            normalizeFieldPath("AdditionalDriver.Claims.DamageType")
        );
    });

    test("treats case, spaces, and hierarchy separators as equivalent", () => {
        expect(normalizeFieldPath("Car Details / Vehicle / Year Of Manufacture")).toBe(
            normalizeFieldPath("cardetails.vehicle.yearofmanufacture")
        );
    });

    test("defines policyholder claims with the same repeated-group contract for Home and Motor", () => {
        const homeClaims = homeSchema.repeatedGroups?.policyHolderClaims;
        const motorClaims = motorSchema.repeatedGroups?.policyHolderClaims;

        expect(homeClaims).toMatchObject({
            section: "PolicyHolder.Claims",
            countField: "PolicyHolder.Claims.TotalClaims"
        });
        expect(Object.keys(homeClaims ?? {}).sort()).toEqual(Object.keys(motorClaims ?? {}).sort());
    });

    test("turns canonical schema paths into readable workbook columns", () => {
        expect(schemaPathLabels("CarDetails.Vehicle.YearOfManufacture")).toEqual({
            businessArea: "Car Details / Vehicle",
            field: "Year Of Manufacture"
        });
        expect(schemaPathLabels("testInfo.scenarioName")).toEqual({
            businessArea: "Test Info",
            field: "Scenario Name"
        });
    });

    test("expands Home and Motor repeated schemas into indexed workbook rows", () => {
        const homeRows = createTemplateFieldRows(homeSchema);
        const motorRows = createTemplateFieldRows(motorSchema);

        expect(homeRows).toContainEqual({
            schemaPath: "PolicyHolder.Claims1.Month",
            businessArea: "Policy Holder / Claims 1",
            field: "Month"
        });
        expect(motorRows).toContainEqual({
            schemaPath: "AdditionalDriver1.Claims1.DamageType",
            businessArea: "Additional Driver 1 / Claims 1",
            field: "Damage Type"
        });
        expect(motorRows).toContainEqual({
            schemaPath: "AdditionalDriver1.Identity.Title",
            businessArea: "Additional Driver 1 / Identity",
            field: "Title"
        });
        expect(homeSchema.repeatedGroups?.policyHolderClaims.templateCount).toBe(1);
        expect(motorSchema.repeatedGroups?.policyHolderClaims.templateCount).toBe(3);
    });

    test("groups claim and conviction controls under their business areas and preserves Motor section order", () => {
        const rows = createTemplateFieldRows(motorSchema);
        const rowIndex = (businessArea: string, field: string) =>
            rows.findIndex((row) => row.businessArea === businessArea && row.field === field);

        expect(rowIndex("Policy Holder / Claims", "Claims Flag")).toBeGreaterThan(-1);
        expect(rowIndex("Policy Holder / Claims", "Total Claims")).toBeGreaterThan(-1);
        expect(
            rowIndex("Policy Holder / Convictions", "Non Motoring Convictions Flag")
        ).toBeGreaterThan(-1);
        expect(rowIndex("Additional Driver 1 / Claims", "Claims Flag")).toBeGreaterThan(-1);
        expect(rowIndex("Additional Driver 1 / Claims", "Total Claims")).toBeGreaterThan(-1);
        expect(rowIndex("Additional Driver 1 / Convictions", "Convictions Flag")).toBeGreaterThan(
            -1
        );

        expect(rowIndex("Policy Holder / Claims", "Claims Flag")).toBeLessThan(
            rowIndex("Policy Holder / Claims", "Total Claims")
        );
        expect(rowIndex("Policy Holder / Claims", "Total Claims")).toBeLessThan(
            rowIndex("Policy Holder / Claims 1", "Type")
        );
        expect(rowIndex("Policy Holder / Claims 1", "Type")).toBeLessThan(
            rowIndex("Policy Holder / Convictions", "Convictions Flag")
        );
        expect(rowIndex("Policy Holder / Convictions", "Convictions Flag")).toBeLessThan(
            rowIndex("Policy Holder / Convictions 1", "Type")
        );
        expect(rowIndex("Policy Holder / Convictions 1", "Type")).toBeLessThan(
            rowIndex("Additional Driver 1 / Claims", "Claims Flag")
        );
        expect(rowIndex("Additional Driver 1 / Claims", "Claims Flag")).toBeLessThan(
            rowIndex("Additional Driver 1 / Claims 1", "Type")
        );
        expect(rowIndex("Additional Driver 1 / Claims 1", "Type")).toBeLessThan(
            rowIndex("Additional Driver 1 / Convictions", "Convictions Flag")
        );
        expect(rowIndex("Additional Driver 1 / Convictions", "Convictions Flag")).toBeLessThan(
            rowIndex("Additional Driver 1 / Convictions 1", "Type")
        );
        expect(rowIndex("Additional Driver 1 / Convictions 1", "Type")).toBeLessThan(
            rowIndex("Cover Details", "Cover Start Day")
        );
        expect(rowIndex("Cover Details", "Cover Start Day")).toBeLessThan(
            rowIndex("Direct Debit Details", "Bank Check Service")
        );
        expect(rowIndex("Direct Debit Details", "Bank Check Service")).toBeLessThan(
            rowIndex("Payment Details", "Payment Gateway Service")
        );
    });

    test("orders Home claim controls and claim rows before convictions and cover sections", () => {
        const rows = createTemplateFieldRows(homeSchema);
        const rowIndex = (businessArea: string, field: string) =>
            rows.findIndex((row) => row.businessArea === businessArea && row.field === field);

        expect(rowIndex("Policy Holder / Claims", "Claims Flag")).toBeLessThan(
            rowIndex("Policy Holder / Claims", "Total Claims")
        );
        expect(rowIndex("Policy Holder / Claims", "Total Claims")).toBeLessThan(
            rowIndex("Policy Holder / Claims 1", "Month")
        );
        expect(rowIndex("Policy Holder / Claims 1", "Month")).toBeLessThan(
            rowIndex("Policy Holder / Convictions", "Criminal Convictions Flag")
        );
        expect(rowIndex("Policy Holder / Convictions", "Criminal Convictions Flag")).toBeLessThan(
            rowIndex("Joint Policy Holders", "Joint Policy Holder Flag")
        );
        expect(rowIndex("Joint Policy Holder 1", "Title")).toBeLessThan(
            rowIndex("Cover Details", "Cover Start Day")
        );
        expect(rowIndex("Cover Details", "Cover Start Day")).toBeLessThan(
            rowIndex("Direct Debit Details", "Bank Check Service")
        );
        expect(rowIndex("Direct Debit Details", "Bank Check Service")).toBeLessThan(
            rowIndex("Payment Details", "Payment Gateway Service")
        );
    });

    test("builds channel worksheets from the product schema", () => {
        const workbook = buildExcelTemplate({
            product: "mOtOr",
            channels: ["DJ"],
            caseColumns: 2
        });
        const channelSheet = workbook.getWorksheet("DJ");

        expect(workbook.worksheets.map((sheet) => sheet.name)).toEqual([
            "Start Here",
            "Field Guide",
            "DJ"
        ]);
        expect(workbook.getWorksheet("Start Here")?.getCell("B2").value).toBe(
            "Motor formBasedData test data template"
        );
        expect([2, 3, 4, 5].map((column) => channelSheet?.getCell(1, column).value)).toEqual([
            "Business area",
            "Field to complete",
            "MOT001",
            "MOT002"
        ]);
        const channelRow =
            createTemplateFieldRows(motorSchema).findIndex(
                (row) =>
                    normalizeFieldPath(row.schemaPath) === normalizeFieldPath("testInfo.channel")
            ) + 2;
        expect(channelSheet?.getCell(channelRow, 4).value).toBe("DJ");
        const browserRow =
            createTemplateFieldRows(motorSchema).findIndex(
                (row) =>
                    normalizeFieldPath(row.schemaPath) === normalizeFieldPath("testInfo.browser")
            ) + 2;
        expect(channelSheet?.getCell(browserRow, 3).value).toBe("Browser");
        expect(channelSheet?.getCell(browserRow, 4).value).toBe("");
    });

    test("builds toolBasedData templates from common and PCW policy groups", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            dataMode: "toolBasedData",
            channels: ["CTM"],
            caseColumns: 1
        });
        const rows = createTemplateFieldRows(motorSchema, "toolBasedData");
        const channelSheet = workbook.getWorksheet("CTM");

        expect(rows.map(({ schemaPath }) => schemaPath)).toContain("pcwMessage.payload");
        expect(rows.map(({ schemaPath }) => schemaPath)).toContain("testInfo.scenarioName");
        expect(rows.map(({ schemaPath }) => schemaPath)).toContain("PaymentDetails.PaymentMode");
        expect(rows.map(({ schemaPath }) => schemaPath)).not.toContain("CarDetails.Vehicle.Make");
        expect(channelSheet?.getColumn(3).values).toContain("Payload");
        expect(channelSheet?.getColumn(3).values).toContain("Format");
    });

    test("resolves channel validation values from the selected hierarchy scope", () => {
        expect(
            getConfiguredChannelsForScope({ business: "Allianz", brand: "AZO", product: "Motor" })
        ).toEqual(["DJ", "CTM", "CNF", "GoCo", "MSM"]);
        expect(
            getConfiguredChannelsForScope({
                business: "Partnership",
                brand: "AUDI",
                product: "Motor"
            })
        ).toEqual(["DJ"]);
    });

    test("expands a mandatory Business selection to all configured product scopes", () => {
        const scopes = resolveDataHierarchyScopes({ business: "allianz" });
        expect(scopes.map(({ business, brand, product }) => [business, brand, product])).toEqual([
            ["Allianz", "AZO", "Motor"],
            ["Allianz", "AZO", "Home"],
            ["Allianz", "BRI", "Motor"]
        ]);
        expect(
            scopes.every(
                ({ channels, selectedChannels }) =>
                    channels.length === 5 && selectedChannels.length === 5
            )
        ).toBe(true);
    });

    test("rejects missing mandatory Business and incompatible partial selections", () => {
        expect(() => resolveDataHierarchyScopes({})).toThrow(
            /Mandatory hierarchy parameter 'business' is missing/
        );
        expect(() =>
            resolveDataHierarchyScopes({ business: "Allianz", brand: "AZO", product: "Invalid" })
        ).toThrow(/No configured hierarchy combinations match/);
    });

    test("expands a configured channel group within each selected hierarchy branch", () => {
        const scopes = resolveDataHierarchyScopes({ business: "Allianz", channel: "PCW" });
        expect(scopes).toHaveLength(3);
        expect(scopes.every(({ selectedChannels }) => selectedChannels.length === 4)).toBe(true);
        expect(scopes[0].selectedChannels).toEqual(["CTM", "CNF", "GoCo", "MSM"]);
    });
});
