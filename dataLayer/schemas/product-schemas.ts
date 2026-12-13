import type { FieldMapping, ProductSchema } from "../types/dataLayer.types";
import { homeGroups } from "./home/groups";
import { homeRepeatedGroups } from "./home/repeatedGroups";
import { motorGroups } from "./motor/groups";
import { motorRepeatedGroups } from "./motor/repeatedGroups";

/** Shared execution metadata is identical across product workbooks. */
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

/** Product schemas selected by the canonical Product hierarchy value. */
export const productSchemas: Readonly<Record<string, ProductSchema>> = Object.freeze({
    Home: {
        groups: { testInfo: testInfoSchema, ...homeGroups },
        repeatedGroups: homeRepeatedGroups,
        fieldTypes: {
            "testInfo.executionFlag": "boolean",
            "testInfo.executionCount": "integer"
        },
        templateOrder: [
            "groups.testInfo",
            "groups.accountInformation",
            "groups.propertyDetails",
            "groups.policyHolder.identity",
            "groups.policyHolder.personalDetails",
            "groups.policyHolder.employmentDetails",
            "groups.policyHolder.contactDetails",
            "groups.policyHolder.claimsControl",
            "repeatedGroups.policyHolderClaims",
            "groups.policyHolder.convictionsControl",
            "groups.jointPolicyHoldersControl",
            "repeatedGroups.jointPolicyHolders",
            "groups.coverDetails",
            "groups.extraCovers",
            "repeatedGroups.specifiedItems",
            "repeatedGroups.bicycles",
            "groups.directDebitDetails",
            "groups.paymentDetails"
        ]
    },
    Motor: {
        groups: { testInfo: testInfoSchema, ...motorGroups },
        repeatedGroups: motorRepeatedGroups,
        fieldTypes: {
            "testInfo.executionFlag": "boolean",
            "testInfo.executionCount": "integer"
        },
        templateOrder: [
            "groups.testInfo",
            "groups.accountInformation",
            "groups.carDetails",
            "groups.policyHolder.identity",
            "groups.policyHolder.address",
            "groups.policyHolder.personalDetails",
            "groups.policyHolder.licenceDetails",
            "groups.policyHolder.drivingHistory",
            "groups.policyHolder.ncdDetails",
            "groups.policyHolder.claimsControl",
            "repeatedGroups.policyHolderClaims",
            "groups.policyHolder.convictionsControl",
            "repeatedGroups.policyHolderConvictions",
            "groups.additionalDriversCount",
            "repeatedGroups.additionalDrivers",
            "groups.coverDetails",
            "groups.directDebitDetails",
            "groups.paymentDetails"
        ]
    }
});
