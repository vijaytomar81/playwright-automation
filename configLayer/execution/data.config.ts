import type { DataWorkbookDiscoveryConfiguration } from "@data/types/data-discovery.types";

/** Supported data representations; keep names and runtime validation in sync. */
export const DATA_MODES = Object.freeze({
    formBasedData: "formBasedData",
    toolBasedData: "toolBasedData"
} as const);

export type DataMode = (typeof DATA_MODES)[keyof typeof DATA_MODES];
export const DATA_MODE_VALUES: readonly DataMode[] = Object.freeze(Object.values(DATA_MODES));

export interface DataModeConfiguration {
    readonly defaultDataMode: DataMode;
    /** Hierarchy channel groups that use PCW Tool payloads wherever they occur. */
    readonly toolBasedChannelGroups: readonly string[];
}

/** Central Data Layer roots, discovery conventions, and representation policy. */
interface DataConfiguration extends DataModeConfiguration {
    readonly dataInputRoots: readonly string[];
    readonly dataOutputRoots: readonly string[];
    readonly dataWorkbookDiscovery: DataWorkbookDiscoveryConfiguration;
}

export const dataConfig: DataConfiguration = Object.freeze({
    dataInputRoots: Object.freeze(["testData/templates"]),
    dataOutputRoots: Object.freeze(["testData/generated"]),
    defaultDataMode: DATA_MODES.formBasedData,
    toolBasedChannelGroups: Object.freeze(["PCW"]),
    dataWorkbookDiscovery: Object.freeze({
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
    })
});
