import type { ClaimsTemplateNode } from "../core/claims.types";

/** Home request defaults and field-level update metadata. */
export const homeClaimTemplate = {
    Claim: {
        AssignedGroup: { Name: { value: "Building Claims Team" } },
        AssignedUser: { DisplayName: { value: "Athena Test Team" } },
        ClaimNumber: { value: "", generated: true },
        ClaimTotalExpenseCosts: {
            Amount: {
                value: "0.00",
                derivedFrom: [
                    "ClaimTotalPayments.Amount",
                    "NetIncurredTotal.Amount",
                    "OpenRecoveryReservesAmount",
                    "RecoveriesAmount"
                ]
            }
        },
        ClaimTotalPayments: { Amount: { value: "0.00", updateable: true } },
        ClosedOutcome: { value: {} },
        CVWorkbench_Ext: { InvestigationOutcome: { value: {} } },
        DualInsuranceFlag: { value: false },
        FeesOnly: { value: false },
        FraudScoreRAG_Ext: { value: "Amber" },
        HomeQuestions_Ext: { HomeTravelContribution: { value: "false" } },
        HomeSubsidence_Ext: { value: {} },
        Exposures: {
            value: [{ State: "open", Coverage: { Type: { Code: "BLDGS" } } }]
        },
        IncidentReport: { value: false },
        IncidentReportReason_Ext: { value: {} },
        Insured: {
            "entity-Person": {
                DateOfBirth: { value: "1967-05-01T00:00:00+01:00" },
                FirstName: { value: "Tobias" },
                LastName: { value: "Sugar" }
            }
        },
        InsuredVehicleIncident_Ext: { Driver: { PrimaryAddress: { value: {} } } },
        LossCause: {
            Code: { value: "", updateable: true },
            Description: { value: "", updateable: true }
        },
        LossCircumstances_Ext: {
            Code: { value: "", updateable: true },
            Description: { value: "", updateable: true }
        },
        LossOrigin_Ext: {
            Code: { value: "", updateable: true },
            Description: { value: "", updateable: true }
        },
        LossDate: { value: "", updateable: true },
        LVFaultRatingView: { value: "1", updateable: true },
        NCDImpact_Ext: { value: "Yes" },
        NCDVehicleRU: { Vehicle: { value: {} } },
        NetIncurredTotal: { Amount: { value: "467.00", updateable: true } },
        OpenRecoveryReservesAmount: { value: "0.00", updateable: true },
        Policy: {
            PolicyNumber: { value: "" },
            PolicySource: { value: "athena" },
            SelectedVehicleRU_Ext: { Vehicle: { value: {} } },
            SelectedPropertyRU: { PolicyLocation: { Address: { value: {} } } },
            Verified: { value: "true" }
        },
        RepudiatedStatus: { value: "false" },
        SubrogationSummary: { SubroClosedOutcome: { value: {} } },
        RecoveriesAmount: { value: "0.00", updateable: true },
        ReopenedReason: { value: {} },
        ReportedDate: { value: "" },
        State: { Code: { value: "open", updateable: true }, Description: { value: "Open" } },
        UpdateTime: { value: "", generated: true }
    }
} as const satisfies ClaimsTemplateNode;
