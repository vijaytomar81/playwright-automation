import type { EnvironmentName } from "@config/execution/environment.config";

export type ClaimsJsonValue =
    string | number | boolean | null | ClaimsJsonValue[] | { [key: string]: ClaimsJsonValue };

export interface ClaimsRequestBody {
    [key: string]: ClaimsJsonValue;
}

export interface ClaimsJsonObject {
    [key: string]: ClaimsJsonValue;
}

export interface ClaimsTemplateField<T = unknown> {
    readonly value: T;
    readonly updateable?: true;
    readonly generated?: true;
    readonly derivedFrom?: readonly string[];
}

export type ClaimsTemplateNode =
    ClaimsTemplateField | { readonly [key: string]: ClaimsTemplateNode };

export type MaterializedClaimsTemplate<T> =
    T extends ClaimsTemplateField<infer Value>
        ? Value
        : T extends readonly (infer Item)[]
          ? MaterializedClaimsTemplate<Item>[]
          : T extends object
            ? { [Key in keyof T]: MaterializedClaimsTemplate<T[Key]> }
            : T;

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
        claimTotalExpenseCosts: { amount: number };
        claimTotalPayments: { amount: number };
        insured: { person: MotorClaimPerson };
        insuredVehicleIncident: { driver: MotorClaimDriver };
        lossCause: { code: string; description: string };
        lossCircumstances: { code: string; description: string };
        lossDate: string;
        lvFaultRating: MotorFaultRating | "";
        ncdImpact: MotorNcdImpact;
        netIncurredTotal: { amount: number };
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

export interface MotorClaimUpdateFields {
    readonly lossDate?: string;
    readonly lvFaultRating?: MotorFaultRating;
    readonly ncdImpact?: MotorNcdImpact;
    readonly lossCause?: { readonly code?: string; readonly description?: string };
    readonly lossCircumstances?: { readonly code?: string; readonly description?: string };
    readonly claimTotalPayments?: { readonly amount?: number };
    readonly netIncurredTotal?: { readonly amount?: number };
    readonly state?: { readonly code?: string };
    readonly insuredVehicleIncident?: {
        readonly driver?: {
            readonly dateOfBirth?: string;
            readonly firstName?: string;
            readonly lastName?: string;
        };
    };
}

export type ClaimsUpdateHttpMethod = "POST" | "PATCH";

export interface HomeClaimUpdateFields {
    readonly LossDate?: string;
    readonly LVFaultRatingView?: MotorFaultRating;
    readonly LossCause?: { readonly Code?: string; readonly Description?: string };
    readonly LossCircumstances_Ext?: { readonly Code?: string; readonly Description?: string };
    readonly LossOrigin_Ext?: { readonly Code?: string; readonly Description?: string };
    readonly ClaimTotalPayments?: { readonly Amount?: string };
    readonly NetIncurredTotal?: { readonly Amount?: string };
    readonly OpenRecoveryReservesAmount?: string;
    readonly RecoveriesAmount?: string;
    readonly State?: { readonly Code?: string };
}

/** Common required identifiers and the requested product-specific changes. */
interface MotorClaimUpdateRequestBase {
    readonly claimNumber: string;
    readonly policyNumber: string;
    readonly updateTime?: string;
    readonly updates: MotorClaimUpdateFields;
}

/** POST sends the existing full body; PATCH sends a sparse body without existingBody. */
export type MotorClaimUpdateRequestData = MotorClaimUpdateRequestBase &
    (
        | { readonly httpMethod: "POST"; readonly existingBody: MotorClaimRequestBody }
        | { readonly httpMethod: "PATCH"; readonly existingBody?: never }
    );

interface HomeClaimUpdateRequestBase {
    readonly claimNumber: string;
    readonly policyNumber: string;
    readonly updateTime?: string;
    readonly updates: HomeClaimUpdateFields;
}

/** POST sends the existing full body; PATCH sends a sparse body without existingBody. */
export type HomeClaimUpdateRequestData = HomeClaimUpdateRequestBase &
    (
        | { readonly httpMethod: "POST"; readonly existingBody: HomeClaimRequestBody }
        | { readonly httpMethod: "PATCH"; readonly existingBody?: never }
    );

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
