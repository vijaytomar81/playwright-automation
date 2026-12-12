import type { FieldMapping, RepeatedGroup } from "../../types/dataLayer.types";

const claimFields: FieldMapping = {
    month: "Month",
    year: "Year",
    type: "Type",
    whatHappened: "WhatHappened",
    value: "Value",
    wishToInsure: "WishToInsure"
};

const jointPolicyHolderFields: FieldMapping = {
    identity: {
        title: "Title",
        firstName: "FirstName",
        lastName: "LastName",
        fullName: "FullName",
        dateOfBirth: "DateOfBirth",
        dateOfBirthDerivation: "DateOfBirthDerivation"
    },
    employmentDetails: {
        employmentStatus: "EmploymentStatus",
        occupation: "Occupation",
        industry: "Industry",
        hasSecondaryOccupation: "HasSecondaryOccupation",
        secondaryOccupation: "SecondaryOccupation",
        secondaryIndustry: "SecondaryIndustry"
    }
};

const specifiedItemFields: FieldMapping = {
    kindOfItem: "KindOfItem",
    description: "Description",
    itemAmount: "ItemAmount",
    outsideHome: "OutsideHome"
};

const bicycleFields: FieldMapping = {
    description: "Description",
    value: "Value",
    outsideHome: "OutsideHome"
};

/** Home collections follow the same repeated-group contract as Motor. */
export const homeRepeatedGroups: Readonly<Record<string, RepeatedGroup>> = Object.freeze({
    policyHolderClaims: {
        section: "PolicyHolder.Claims",
        countField: "PolicyHolder.Claims.TotalClaims",
        controlFlagField: "PolicyHolder.Claims.ClaimsFlag",
        templateCount: 1,
        fields: claimFields
    },
    jointPolicyHolders: {
        section: "JointPolicyHolder",
        countField: "JointPolicyHolders.TotalJointPolicyHolders",
        controlFlagField: "JointPolicyHolders.JointPolicyHolderFlag",
        templateCount: 1,
        fields: jointPolicyHolderFields
    },
    specifiedItems: {
        section: "SpecifiedItem",
        countField: "ExtraCovers.TotalSpecifiedItems",
        templateCount: 1,
        fields: specifiedItemFields
    },
    bicycles: {
        section: "Bicycle",
        countField: "ExtraCovers.TotalBicycles",
        templateCount: 1,
        fields: bicycleFields
    }
});
