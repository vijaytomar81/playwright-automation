import type {
    ClaimsDeepPartial,
    HomeClaimRequestBody,
    HomeClaimUpdateRequestData,
    MotorFaultRating
} from "../core/claims.types";
import {
    homeClaimCodeMapping,
    type HomeLossCauseCode,
    type HomeLossCircumstanceCode
} from "../loss-code-mappings/home-claim-code.mapping";
import { resolveClaimCodes } from "../claimsUtils/claim-code-resolver.util";
import { generateClaimNumber } from "../claimsUtils/claim-number.helper";
import {
    resolveClaimDateTimes,
    resolveClaimUpdateTime
} from "../claimsUtils/claim-date-time.util";
import { mergeClaimTemplate } from "../claimsUtils/claim-template.util";
import {
    assertClaimUpdateHasValues,
    assertRequiredClaimValues
} from "../claimsUtils/required-claim-values.util";
import { homeClaimTemplate } from "../templates/home-claim.template";

export interface HomeClaimOptions {
    readonly lossDate?: string;
    readonly lvFaultRating: MotorFaultRating;
    readonly policyNumber: string;
    readonly reportedDate?: string;
    readonly updateTime?: string;
    readonly lossCauseCode?: HomeLossCauseCode;
    readonly lossCircumstanceCode?: HomeLossCircumstanceCode;
    /** Optional request fields override the corresponding Home template values. */
    readonly overrides?: ClaimsDeepPartial<HomeClaimRequestBody>;
}

/** Build the Home request from its template and test-provided required values. */
export function createHomeClaimRequestBody(options: HomeClaimOptions): HomeClaimRequestBody {
    const claimNumber = generateClaimNumber();
    const dateTimes = resolveClaimDateTimes(options);
    assertRequiredClaimValues({
        ClaimNumber: claimNumber,
        LossDate: dateTimes.lossDate,
        LVFaultRatingView: options.lvFaultRating,
        PolicyNumber: options.policyNumber,
        ReportedDate: dateTimes.reportedDate,
        UpdateTime: dateTimes.updateTime
    });

    const body = mergeClaimTemplate(homeClaimTemplate, options.overrides);
    const codes = resolveClaimCodes(
        homeClaimCodeMapping,
        options.lossCauseCode,
        options.lossCircumstanceCode
    );

    body.Claim.ClaimNumber = claimNumber;
    body.Claim.LossDate = dateTimes.lossDate;
    body.Claim.LVFaultRatingView = options.lvFaultRating;
    body.Claim.Policy.PolicyNumber = options.policyNumber;
    body.Claim.ReportedDate = dateTimes.reportedDate;
    body.Claim.UpdateTime = dateTimes.updateTime;
    body.Claim.LossCause = {
        Code: codes.lossCause.code,
        Description: codes.lossCause.description
    };
    body.Claim.LossCircumstances_Ext = {
        Code: codes.lossCircumstance.code,
        Description: codes.lossCircumstance.description
    };

    return body;
}

/** Apply Home claim updates, preserve untouched fields, and resolve mapped code descriptions. */
export function buildHomeClaimUpdateRequestBody(
    options: HomeClaimUpdateRequestData
): HomeClaimRequestBody {
    const updateTime = resolveClaimUpdateTime(options.updateTime);
    assertRequiredClaimValues({
        claimNumber: options.claimNumber,
        policyNumber: options.policyNumber,
        updateTime
    }, "Home claim update");
    assertClaimUpdateHasValues(options.updates, "Home");
    if (options.existingBody.Claim.ClaimNumber !== options.claimNumber) {
        throw new Error("Update claim number must match the existing request body.");
    }
    if (options.existingBody.Claim.Policy.PolicyNumber !== options.policyNumber) {
        throw new Error("Update policy number must match the existing request body.");
    }

    const updatedBody = mergeClaimTemplate(options.existingBody, { Claim: options.updates });
    const causeChanged = options.updates.LossCause?.Code !== undefined;
    const codes = resolveClaimCodes(
        homeClaimCodeMapping,
        options.updates.LossCause?.Code ?? options.existingBody.Claim.LossCause.Code,
        options.updates.LossCircumstances_Ext?.Code ??
            (causeChanged ? undefined : options.existingBody.Claim.LossCircumstances_Ext.Code)
    );
    updatedBody.Claim.LossCause = {
        Code: codes.lossCause.code,
        Description: codes.lossCause.description
    };
    updatedBody.Claim.LossCircumstances_Ext = {
        Code: codes.lossCircumstance.code,
        Description: codes.lossCircumstance.description
    };
    updatedBody.Claim.ClaimNumber = options.claimNumber;
    updatedBody.Claim.Policy.PolicyNumber = options.policyNumber;
    updatedBody.Claim.UpdateTime = updateTime;
    return updatedBody;
}
