import type { ProductSchema } from "../../types/dataLayer.types";
import { DATA_MODES } from "@config/execution/data.config";
import { commonFieldTypes, commonGroup, testInfoSchema } from "../common/groups";
import { homeGroups } from "./groups";
import { homeRepeatedGroups } from "./repeatedGroups";
import { pcwMessageSchema, toolBasedPolicyGroup } from "../tool-based/groups";

/** Home field schema and its mode-specific policy groups. */
export const homeSchema: ProductSchema = Object.freeze({
    groups: Object.freeze({
        ...homeGroups,
        testInfo: testInfoSchema,
        pcwMessage: pcwMessageSchema
    }),
    repeatedGroups: homeRepeatedGroups,
    dataGroups: Object.freeze({
        commonGroup,
        policyGroup: Object.freeze({
            [DATA_MODES.formBasedData]: Object.freeze([
                "groups.propertyDetails",
                "groups.policyHolder",
                "groups.jointPolicyHoldersControl",
                "groups.coverDetails",
                "groups.extraCovers",
                "repeatedGroups.policyHolderClaims",
                "repeatedGroups.jointPolicyHolders",
                "repeatedGroups.specifiedItems",
                "repeatedGroups.bicycles"
            ] as const),
            [DATA_MODES.toolBasedData]: toolBasedPolicyGroup
        })
    }),
    fieldTypes: commonFieldTypes,
    templateOrder: Object.freeze([
        "groups.testInfo",
        "groups.accountInformation",
        "groups.pcwMessage",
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
    ])
});
