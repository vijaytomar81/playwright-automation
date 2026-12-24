import type { EnvironmentName } from "@config/execution/environment.config";

export type ClaimsJsonValue =
    string | number | boolean | null | ClaimsJsonValue[] | { [key: string]: ClaimsJsonValue };

export interface ClaimsRequestBody {
    [key: string]: ClaimsJsonValue;
}

export interface ClaimsJsonObject {
    [key: string]: ClaimsJsonValue;
}

export type ClaimsDeepPartial<T> = T extends readonly (infer Item)[]
    ? ClaimsDeepPartial<Item>[]
    : T extends object
      ? { [Key in keyof T]?: ClaimsDeepPartial<T[Key]> }
      : T;

export type MotorFaultRating = "1" | "2" | "4";
export type MotorNcdImpact = "Yes" | "No";

export interface MotorClaimPerson extends ClaimsJsonObject {
    dateOfBirth: string;
    firstName: string;
    lastName: string;
}

export interface MotorClaimDriver extends MotorClaimPerson, ClaimsJsonObject {
    primaryAddress: ClaimsJsonObject;
}

export interface MotorClaimVehicle extends ClaimsJsonObject {
    licensePlate: string;
    make: string;
    model: string;
}

export interface MotorClaimRequestBody extends ClaimsRequestBody {
    claim: {
        [key: string]: ClaimsJsonValue;
        assignedGroup: { name: string };
        assignedUser: { displayName: string };
        claimNumber: string;
        insured: { person: MotorClaimPerson };
        insuredVehicleIncident: { driver: MotorClaimDriver };
        lossCause: { code: string; description: string };
        lossCircumstances: { code: string; description: string };
        lossDate: string;
        lvFaultRating: MotorFaultRating | "";
        ncdImpact: MotorNcdImpact;
        policy: {
            policyNumber: string;
            policySource: string;
            selectedVehicle: { vehicle: MotorClaimVehicle };
        };
        reportedDate: string;
        state: { code: string };
        updateTime: string;
    };
}

export interface MotorClaimUpdateRequestData {
    readonly existingBody: MotorClaimRequestBody;
    readonly claimNumber: string;
    readonly policyNumber: string;
    readonly updateTime?: string;
    readonly updates: ClaimsDeepPartial<MotorClaimRequestBody["claim"]>;
}

export interface HomeClaimUpdateRequestData {
    readonly existingBody: HomeClaimRequestBody;
    readonly claimNumber: string;
    readonly policyNumber: string;
    readonly updateTime?: string;
    readonly updates: ClaimsDeepPartial<HomeClaimRequestBody["Claim"]>;
}

export type ClaimsUpdateRequestData =
    | ({ readonly product: "Motor" } & MotorClaimUpdateRequestData)
    | ({ readonly product: "Home" } & HomeClaimUpdateRequestData);

export interface HomeClaimRequestBody extends ClaimsRequestBody {
    Claim: HomeClaimData;
}

export interface HomeClaimData extends ClaimsJsonObject {
    AssignedGroup: { Name: string };
    AssignedUser: { DisplayName: string };
    ClaimNumber: string;
    ClaimTotalExpenseCosts: { Amount: string };
    ClaimTotalPayments: { Amount: string };
    CVWorkbench_Ext: { InvestigationOutcome: ClaimsJsonObject };
    HomeQuestions_Ext: { HomeTravelContribution: "true" | "false" };
    HomeSubsidence_Ext: ClaimsJsonObject;
    Exposures: { State: string; Coverage: { Type: { Code: string } } }[];
    DualInsuranceFlag: boolean;
    FraudScoreRAG_Ext: string;
    IncidentReport: boolean;
    IncidentReportReason_Ext: ClaimsJsonObject;
    Insured: { "entity-Person": HomeClaimPerson };
    InsuredVehicleIncident_Ext: { Driver: { PrimaryAddress: ClaimsJsonObject } };
    LossCause: { Code: string; Description: string };
    LossCircumstances_Ext: { Code: string; Description: string };
    LossOrigin_Ext: { Code: string; Description: string };
    LossDate: string;
    LVFaultRatingView: MotorFaultRating | "";
    NCDImpact_Ext: MotorNcdImpact;
    NCDVehicleRU: { Vehicle: ClaimsJsonObject };
    NetIncurredTotal: { Amount: string };
    OpenRecoveryReservesAmount: string;
    Policy: {
        PolicyNumber: string;
        PolicySource: string;
        SelectedVehicleRU_Ext: { Vehicle: ClaimsJsonObject };
        SelectedPropertyRU: { PolicyLocation: { Address: ClaimsJsonObject } };
        Verified: "true" | "false";
    };
    RepudiatedStatus: "true" | "false";
    SubrogationSummary: { SubroClosedOutcome: ClaimsJsonObject };
    RecoveriesAmount: string;
    ReopenedReason: ClaimsJsonObject;
    ReportedDate: string;
    State: { Code: string; Description: string };
    UpdateTime: string;
}

export interface HomeClaimPerson extends ClaimsJsonObject {
    DateOfBirth: string;
    FirstName: string;
    LastName: string;
}

export interface FullPolicyLookupParameters {
    readonly policyNumber: string;
    readonly lossDate: string;
}

export interface FullPolicyLookupRequestData extends FullPolicyLookupParameters {
    /** Optional product override for product-aware endpoint resolution. */
    readonly product?: string;
}

export interface ClaimsEnvironment {
    readonly environment: EnvironmentName;
    readonly hierarchy: Readonly<Record<string, string>>;
}
