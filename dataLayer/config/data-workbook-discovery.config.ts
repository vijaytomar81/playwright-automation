import type { DataWorkbookDiscoveryConfiguration } from "../types/data-discovery.types";

/** Workbook placement and worksheet naming rules for data generation. */
export const dataWorkbookDiscoveryConfig: DataWorkbookDiscoveryConfiguration = Object.freeze({
    defaultRuleId: "product-workbook",
    rules: Object.freeze([
        Object.freeze({
            id: "product-workbook",
            when: Object.freeze({}),
            workbookScope: "product" as const,
            workbookPath: "{business}/{brand}/{brand}_{product}_TestData.xlsx",
            worksheetName: "{channel}"
        }),
        Object.freeze({
            id: "azo-product-workbook",
            when: Object.freeze({ business: "Allianz", brand: "AZO" }),
            workbookScope: "product" as const,
            workbookPath: "{business}/{brand}/{brand}_{product}_TestData.xlsx",
            worksheetName: "{channel}"
        }),
        Object.freeze({
            id: "bri-channel-workbooks",
            when: Object.freeze({ business: "Allianz", brand: "BRI" }),
            workbookScope: "channel" as const,
            workbookPath: "{business}/{brand}/{brand}_{product}_{channel}_TestData.xlsx",
            worksheetName: "Test Data"
        }),
        Object.freeze({
            id: "partnership-business-workbook",
            when: Object.freeze({ business: "Partnership", product: "Motor" }),
            workbookScope: "business" as const,
            workbookPath: "{business}/{business}_TestData.xlsx",
            worksheetName: "{brand}"
        })
    ]),
    outputDataFileName: "{brand}_{product}_{channel}_TestData.json"
});
