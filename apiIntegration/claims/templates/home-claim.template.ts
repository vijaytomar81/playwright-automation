import type { HomeClaimRequestBody } from "../core/claims.types";

/** Shared Home request baseline from Home_claim_request_message.txt. */
export const homeClaimTemplate: HomeClaimRequestBody = {
    Claim: {
        AssignedGroup: { Name: "Building Claims Team" },
        AssignedUser: { DisplayName: "Athena Test Team" },
        ClaimNumber: "",
        ClaimTotalExpenseCosts: { Amount: "0.00" },
        ClaimTotalPayments: { Amount: "0.00" },
        ClosedOutcome: {},
        CVWorkbench_Ext: { InvestigationOutcome: {} },
        DualInsuranceFlag: false,
        FeesOnly: false,
        FraudScoreRAG_Ext: "Amber",
        HomeQuestions_Ext: { HomeTravelContribution: "false" },
        HomeSubsidence_Ext: {},
        Exposures: [{ State: "open", Coverage: { Type: { Code: "BLDGS" } } }],
        IncidentReport: false,
        IncidentReportReason_Ext: {},
        Insured: {
            "entity-Person": {
                DateOfBirth: "1967-05-01T00:00:00+01:00",
                FirstName: "Tobias",
                LastName: "Sugar"
            }
        },
        InsuredVehicleIncident_Ext: { Driver: { PrimaryAddress: {} } },
        LossCause: { Code: "", Description: "" },
        LossCircumstances_Ext: { Code: "", Description: "" },
        LossOrigin_Ext: { Code: "", Description: "" },
        LossDate: "",
        LVFaultRatingView: "",
        NCDImpact_Ext: "Yes",
        NCDVehicleRU: { Vehicle: {} },
        NetIncurredTotal: { Amount: "467.00" },
        OpenRecoveryReservesAmount: "0.00",
        Policy: {
            PolicyNumber: "",
            PolicySource: "athena",
            SelectedVehicleRU_Ext: { Vehicle: {} },
            SelectedPropertyRU: { PolicyLocation: { Address: {} } },
            Verified: "true"
        },
        RepudiatedStatus: "false",
        SubrogationSummary: { SubroClosedOutcome: {} },
        RecoveriesAmount: "0.00",
        ReopenedReason: {},
        ReportedDate: "",
        State: { Code: "open", Description: "Open" },
        UpdateTime: ""
    }
};
