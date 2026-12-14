import type { FieldMapping, ProductDataGroups } from "../../types/dataLayer.types";

/** Test execution metadata shared by every product workbook and JSON file. */
export const testInfoSchema: FieldMapping = Object.freeze({
    scenarioName: "testInfo.scenarioName",
    scenarioType: "testInfo.scenarioType",
    expectedResult: "testInfo.expectedResult",
    expectedMessage: "testInfo.expectedMessage",
    channel: "testInfo.channel",
    browser: "testInfo.browser",
    executionFlag: "testInfo.executionFlag",
    executionCount: "testInfo.executionCount"
});

/** Mode-independent groups present in each product representation. */
export const commonGroup: ProductDataGroups["commonGroup"] = Object.freeze([
    "groups.testInfo",
    "groups.accountInformation",
    "groups.directDebitDetails",
    "groups.paymentDetails"
]);

/** Non-string execution metadata fields in the otherwise string-valued schema. */
export const commonFieldTypes = Object.freeze({
    "testInfo.executionFlag": "boolean",
    "testInfo.executionCount": "integer"
} as const);
