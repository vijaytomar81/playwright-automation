import type { ProductSchema } from "../../types/dataLayer.types";
import { DATA_MODES } from "@config/execution/data.config";
import { commonFieldTypes, commonGroup, testInfoSchema } from "../common/groups";
import { motorGroups } from "./groups";
import { motorRepeatedGroups } from "./repeatedGroups";
import { pcwMessageSchema, toolBasedPolicyGroup } from "../tool-based/groups";

/** Motor field schema and its mode-specific policy groups. */
export const motorSchema: ProductSchema = Object.freeze({
    groups: Object.freeze({
        ...motorGroups,
        testInfo: testInfoSchema,
        pcwMessage: pcwMessageSchema
    }),
    repeatedGroups: motorRepeatedGroups,
    dataGroups: Object.freeze({
        commonGroup,
        policyGroup: Object.freeze({
            [DATA_MODES.formBasedData]: Object.freeze([
                "groups.carDetails",
                "groups.policyHolder",
                "groups.additionalDriversCount",
                "groups.coverDetails",
                "repeatedGroups.policyHolderClaims",
                "repeatedGroups.policyHolderConvictions",
                "repeatedGroups.additionalDrivers"
            ] as const),
            [DATA_MODES.toolBasedData]: toolBasedPolicyGroup
        })
    }),
    fieldTypes: commonFieldTypes,
    templateOrder: Object.freeze([
        "groups.testInfo",
        "groups.accountInformation",
        "groups.pcwMessage",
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
    ])
});
