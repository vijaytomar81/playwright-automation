import type { FieldMapping, RepeatedGroup } from "../../types/dataLayer.types";

const claimFields: FieldMapping = {
    type: "Type",
    reason: "Reason",
    description: "Description",
    date: "Date",
    atFault: "AtFault",
    driver: "Driver",
    injuries: "Injuries",
    theftType: "TheftType",
    claimMadeFor: "ClaimMadeFor",
    damageType: "DamageType",
    cost: "Cost",
    againstOwnPolicy: "AgainstOwnPolicy",
    affectedNCD: "AffectedNCD"
};

const convictionFields: FieldMapping = {
    type: "Type",
    code: "Code",
    codeOtherOption: "CodeOther",
    location: "Location",
    date: "Date",
    points: "Points",
    fineAmount: "FineAmount",
    banLengthMonths: "BanLengthMonths",
    accidentRelated: "AccidentRelated",
    breathalysed: "Breathalysed",
    breathalyserReading: "BreathalyserReading",
    resultedInDisqualification: "ResultedInDisqualification"
};

export const motorRepeatedGroups: Record<string, RepeatedGroup> = {
    // ==========================================
    // Policy Holder Claims
    // ==========================================

    policyHolderClaims: {
        section: "PolicyHolder.Claims",
        countField: "PolicyHolder.Claims.TotalClaims",
        controlFlagField: "PolicyHolder.Claims.ClaimsFlag",
        templateCount: 3,
        fields: claimFields
    },

    // ==========================================
    // Policy Holder Convictions
    // ==========================================

    policyHolderConvictions: {
        section: "PolicyHolder.Convictions",
        countField: "PolicyHolder.Convictions.TotalConvictions",
        controlFlagField: "PolicyHolder.Convictions.ConvictionsFlag",
        templateCount: 3,
        fields: convictionFields
    },

    // ==========================================
    // Additional Drivers
    // ==========================================

    additionalDrivers: {
        section: "AdditionalDriver",
        countField: "AdditionalDrivers.TotalAdditionalDrivers",
        templateCount: 5,

        fields: {
            // ==================================
            // Driver Identity
            // ==================================

            identity: {
                title: "Identity.Title",
                firstName: "Identity.FirstName",
                lastName: "Identity.LastName",
                fullName: "Identity.FullName",
                gender: "Identity.Gender",
                dateOfBirth: "Identity.DateOfBirth",
                dateOfBirthDerivation: "Identity.DateOfBirthDerivation",
                relationToPolicyHolder: "Identity.RelationshipToPolicyHolder",
                relationToPolicyHolderOther: "Identity.RelationshipToPolicyHolderOther"
            },

            // ==================================
            // Driver Address
            // ==================================

            address: {
                houseNumber: "Address.HouseNumber",
                postcode: "Address.Postcode",
                addressLine: "Address.AddressLine",
                livesInUKYears: "Address.LivesInUKYears",
                ukResidentSince: "Address.UKResidentSince",
                isUKResident: "Address.IsUKResident"
            },

            // ==================================
            // Driver Personal Details
            // ==================================

            personalDetails: {
                maritalStatus: "PersonalDetails.MaritalStatus",
                homeOwnership: "PersonalDetails.HomeOwnership",
                childrenUnder16: "PersonalDetails.ChildrenUnder16",
                employmentStatus: "PersonalDetails.EmploymentStatus",
                occupation: "PersonalDetails.Occupation",
                industry: "PersonalDetails.Industry",
                hasSecondaryOccupation: "PersonalDetails.HasSecondaryOccupation",
                otherJob: "PersonalDetails.OtherJob",
                otherJobIndustry: "PersonalDetails.OtherJobIndustry",
                studentType: "PersonalDetails.StudentType",
                bestDescription: "PersonalDetails.BestDescription",
                phone: "PersonalDetails.Phone",
                lvMemberAnswer: "PersonalDetails.LVMemberAnswer"
            },

            // ==================================
            // Driver Licence Details
            // ==================================

            licenceDetails: {
                enterDriverDetailsManually: "LicenceDetails.EnterDriverDetailsManually",
                haveDrivingLicenceHandy: "LicenceDetails.HaveDrivingLicenceHandy",
                licenceNumber: "LicenceDetails.LicenceNumber",
                licencePart1: "LicenceDetails.LicencePart1",
                licencePart2: "LicenceDetails.LicencePart2",
                licencePart3: "LicenceDetails.LicencePart3",
                licencePart4: "LicenceDetails.LicencePart4",
                licenceType: "LicenceDetails.LicenceType",
                licenceIssuedLocation: "LicenceDetails.LicenceIssuedLocation",
                licenceManualOrAutomatic: "LicenceDetails.LicenceManualOrAutomatic",
                licenceHeldYears: "LicenceDetails.LicenceHeldYears",
                licenceExperience: "LicenceDetails.LicenceExperience",
                yearsSinceTestPassed: "LicenceDetails.YearsSinceTestPassed",
                licenceRestrictionDuration: "LicenceDetails.LicenceRestrictionDuration",
                licenceDate: "LicenceDetails.LicenceDate"
            },

            // ==================================
            // Driver Driving History
            // ==================================

            drivingHistory: {
                additionalDrivingQualifications: "DrivingHistory.AdditionalDrivingQualifications",
                qualificationType: "DrivingHistory.QualificationType",
                qualificationDate: "DrivingHistory.QualificationDate",
                iamCertificate: "DrivingHistory.IAMCertificate",
                passPlusCertificate: "DrivingHistory.PassPlusCertificate",
                medicalConditionFlag: "DrivingHistory.MedicalConditionFlag",
                medicalConditionDetails: "DrivingHistory.MedicalConditionDetails",
                dvlaAwareOfMedicalCondition: "DrivingHistory.DVLAAwareOfMedicalCondition",
                heldCarInsuranceInLast2Years: "DrivingHistory.HeldCarInsuranceInLast2Years",
                drivenCarNotInsured: "DrivingHistory.DrivenCarNotInsured",
                insuranceDeclinedCancelled: "DrivingHistory.InsuranceDeclinedCancelled",
                unspentNonDrivingConvictions: "DrivingHistory.UnspentNonDrivingConvictions",
                useAnotherVehicle: "DrivingHistory.UseAnotherVehicle",
                otherVehicleUsage: "DrivingHistory.OtherVehicleUsage",
                namedDriverExperience: "DrivingHistory.NamedDriverExperience",
                namedDriverExperienceYears: "DrivingHistory.NamedDriverExperienceYears",
                ownsAnotherVehicle: "DrivingHistory.OwnsAnotherVehicle"
            },

            // ==================================
            // Driver NCD Details
            // ==================================

            ncdDetails: {
                ncdYears: "NCDDetails.NCDYears",
                howWasNCDEarned: "NCDDetails.HowWasNCDEarned",
                protectNCD: "NCDDetails.ProtectNCD",
                ncdProtected: "NCDDetails.NCDProtected"
            },

            // ==================================
            // Driver Claims Control
            // ==================================

            claimsControl: {
                enabled: "Claims.ClaimsFlag",
                count: "Claims.TotalClaims"
            },

            // ==================================
            // Driver Convictions Control
            // ==================================

            convictionsControl: {
                enabled: "Convictions.ConvictionsFlag",
                count: "Convictions.TotalConvictions",
                nonMotoringFlag: "Convictions.NonMotoringConvictionsFlag"
            }
        },

        // ======================================
        // Independent Claims and Convictions
        // for Each Additional Driver
        // ======================================

        repeatedGroups: {
            claims: {
                section: "Claims",
                countField: "Claims.TotalClaims",
                controlFlagField: "Claims.ClaimsFlag",
                templateCount: 3,
                fields: claimFields
            },

            convictions: {
                section: "Convictions",
                countField: "Convictions.TotalConvictions",
                controlFlagField: "Convictions.ConvictionsFlag",
                templateCount: 3,
                fields: convictionFields
            }
        },
        templateOrder: [
            "fields.identity",
            "fields.address",
            "fields.personalDetails",
            "fields.licenceDetails",
            "fields.drivingHistory",
            "fields.ncdDetails",
            "fields.claimsControl",
            "repeatedGroups.claims",
            "fields.convictionsControl",
            "repeatedGroups.convictions"
        ]
    }
};
