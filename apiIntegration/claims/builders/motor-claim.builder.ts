import type {
    ClaimsDeepPartial,
    MotorClaimRequestBody,
    MotorClaimUpdateRequestData,
    MotorFaultRating
} from "../core/claims.types";
import {
    motorClaimCodeMapping,
    type MotorLossCauseCode,
    type MotorLossCircumstanceCode
} from "../loss-code-mappings/motor-claim-code.mapping";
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
import { motorClaimTemplate } from "../templates/motor-claim.template";

export interface MotorClaimOptions {
    readonly lossDate?: string;
    readonly lvFaultRating: MotorFaultRating;
    readonly policyNumber: string;
    readonly reportedDate?: string;
    readonly updateTime?: string;
    readonly lossCauseCode?: MotorLossCauseCode;
    readonly lossCircumstanceCode?: MotorLossCircumstanceCode;
    /** Optional request fields override the corresponding Motor template values. */
    readonly overrides?: ClaimsDeepPartial<MotorClaimRequestBody>;
}

export type MotorClaimUpdateFields = ClaimsDeepPartial<MotorClaimRequestBody["claim"]>;

/** Build the Motor request from the reference template and test-provided required values. */
export function createMotorClaimRequestBody(options: MotorClaimOptions): MotorClaimRequestBody {
    const claimNumber = generateClaimNumber();
    const dateTimes = resolveClaimDateTimes(options);
    assertRequiredClaimValues({
        claimNumber,
        lossDate: dateTimes.lossDate,
        lvFaultRating: options.lvFaultRating,
        policyNumber: options.policyNumber,
        reportedDate: dateTimes.reportedDate,
        updateTime: dateTimes.updateTime
    });

    const body = mergeClaimTemplate(motorClaimTemplate, options.overrides);
    const codes = resolveClaimCodes(
        motorClaimCodeMapping,
        options.lossCauseCode,
        options.lossCircumstanceCode
    );

    body.claim.claimNumber = claimNumber;
    body.claim.lossDate = dateTimes.lossDate;
    body.claim.lvFaultRating = options.lvFaultRating;
    body.claim.policy.policyNumber = options.policyNumber;
    body.claim.reportedDate = dateTimes.reportedDate;
    body.claim.updateTime = dateTimes.updateTime;
    body.claim.lossCause = codes.lossCause;
    body.claim.lossCircumstances = codes.lossCircumstance;

    return body;
}

/** Apply approved changes while preserving all other existing Motor claim fields. */
export function buildMotorClaimUpdateRequestBody(
    options: MotorClaimUpdateRequestData
): MotorClaimRequestBody {
    const updateTime = resolveClaimUpdateTime(options.updateTime);
    assertRequiredClaimValues({
        claimNumber: options.claimNumber,
        policyNumber: options.policyNumber,
        updateTime
    }, "Motor claim update");
    assertClaimUpdateHasValues(options.updates, "Motor");
    if (options.existingBody.claim.claimNumber !== options.claimNumber) {
        throw new Error("Update claim number must match the existing request body.");
    }
    if (options.existingBody.claim.policy.policyNumber !== options.policyNumber) {
        throw new Error("Update policy number must match the existing request body.");
    }

    const updatedBody = mergeClaimTemplate(options.existingBody, { claim: options.updates });
    const causeChanged = options.updates.lossCause?.code !== undefined;
    const codes = resolveClaimCodes(
        motorClaimCodeMapping,
        options.updates.lossCause?.code ?? options.existingBody.claim.lossCause.code,
        options.updates.lossCircumstances?.code ??
            (causeChanged ? undefined : options.existingBody.claim.lossCircumstances.code)
    );
    updatedBody.claim.lossCause = codes.lossCause;
    updatedBody.claim.lossCircumstances = codes.lossCircumstance;
    updatedBody.claim.claimNumber = options.claimNumber;
    updatedBody.claim.policy.policyNumber = options.policyNumber;
    updatedBody.claim.updateTime = updateTime;
    return updatedBody;
}
