import { homeGroups } from "./groups";
import { homeRepeatedGroups } from "./repeatedGroups";
import type { ProductSchema } from "../../types/dataLayer.types";

/** Complete Home schema composed from its groups and collections. */
export const homeSchema: ProductSchema = {
    groups: homeGroups,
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
};
