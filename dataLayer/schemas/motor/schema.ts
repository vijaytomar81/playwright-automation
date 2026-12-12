import type { ProductSchema } from "../../types/dataLayer.types";
import { motorGroups } from "./groups";
import { motorRepeatedGroups } from "./repeatedGroups";

export const motorSchema: ProductSchema = {
    groups: motorGroups,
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
};
