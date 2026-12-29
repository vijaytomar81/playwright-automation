import type {
    ClaimsDeepPartial,
    ClaimsJsonValue,
    ClaimsRequestBody,
    MaterializedClaimsTemplate,
    MotorClaimRequestBody,
    MotorClaimUpdateRequestData,
    MotorFaultRating
} from "../core/claims.types";
import {
    motorClaimCodeMapping,
    type MotorLossCauseCode,
    type MotorLossCircumstanceCode
} from "../loss-code-mappings/motor-claim-code.mapping";
import {
    resolveClaimCodes,
    resolveClaimDescription
} from "../claimsUtils/claim-code-resolver.util";
import { generateClaimNumber } from "../claimsUtils/claim-number.helper";
import { resolveClaimDateTimes, resolveClaimUpdateTime } from "../claimsUtils/claim-date-time.util";
import {
    assertAllowedClaimUpdateFields,
    getClaimTemplatePaths,
    mergeClaimRequestBody,
    mergeClaimTemplate
} from "../claimsUtils/claim-template.util";
import {
    assertClaimUpdateHasValues,
    assertRequiredClaimValues
} from "../claimsUtils/required-claim-values.util";
import { motorClaimTemplate } from "../templates/motor-claim.template";

export interface MotorClaimOptions {
    readonly lossDate?: string;
    readonly lvFaultRating?: MotorFaultRating;
    readonly policyNumber: string;
    readonly reportedDate?: string;
    readonly updateTime?: string;
    readonly lossCauseCode?: MotorLossCauseCode;
    readonly lossCircumstanceCode?: MotorLossCircumstanceCode;
    /** Optional request fields override the corresponding Motor template values. */
    readonly overrides?: ClaimsDeepPartial<MotorClaimRequestBody>;
}

/** Build the Motor request; policy is required and optional values receive defaults. */
export function createMotorClaimRequestBody(options: MotorClaimOptions): MotorClaimRequestBody {
    const claimNumber = generateClaimNumber();
    const lvFaultRating = options.lvFaultRating || "1";
    const dateTimes = resolveClaimDateTimes(options);
    assertRequiredClaimValues({
        claimNumber,
        lossDate: dateTimes.lossDate,
        lvFaultRating,
        policyNumber: options.policyNumber,
        reportedDate: dateTimes.reportedDate,
        updateTime: dateTimes.updateTime
    });

    const body = mergeClaimTemplate(
        motorClaimTemplate,
        options.overrides as ClaimsDeepPartial<
            MaterializedClaimsTemplate<typeof motorClaimTemplate>
        >
    ) as unknown as MotorClaimRequestBody;
    const codes = resolveClaimCodes(
        motorClaimCodeMapping,
        options.lossCauseCode,
        options.lossCircumstanceCode
    );

    body.claim.claimNumber = claimNumber;
    body.claim.lossDate = dateTimes.lossDate;
    body.claim.lvFaultRating = lvFaultRating;
    body.claim.policy.policyNumber = options.policyNumber;
    body.claim.reportedDate = dateTimes.reportedDate;
    body.claim.updateTime = dateTimes.updateTime;
    body.claim.lossCause = codes.lossCause;
    body.claim.lossCircumstances = codes.lossCircumstance;
    body.claim.claimTotalExpenseCosts.amount =
        body.claim.claimTotalPayments.amount + body.claim.netIncurredTotal.amount;

    return body;
}

/** Apply approved changes while preserving all other existing Motor claim fields. */
export function buildMotorClaimUpdateRequestBody(
    options: MotorClaimUpdateRequestData
): ClaimsRequestBody {
    const updateTime = resolveClaimUpdateTime(options.updateTime);
    assertRequiredClaimValues(
        {
            claimNumber: options.claimNumber,
            policyNumber: options.policyNumber,
            updateTime
        },
        "Motor claim update"
    );
    assertAllowedClaimUpdateFields(
        options.updates,
        getClaimTemplatePaths(motorClaimTemplate.claim, "updateable"),
        "Motor"
    );
    assertClaimUpdateHasValues(options.updates, "Motor");
    if (options.httpMethod === "PATCH") {
        return buildMotorPartialUpdateBody(options, updateTime);
    }

    if (options.existingBody.claim.claimNumber !== options.claimNumber) {
        throw new Error("Update claim number must match the existing request body.");
    }
    if (options.existingBody.claim.policy.policyNumber !== options.policyNumber) {
        throw new Error("Update policy number must match the existing request body.");
    }

    const updatedBody = mergeClaimRequestBody(options.existingBody, {
        claim: options.updates as ClaimsDeepPartial<MotorClaimRequestBody["claim"]>
    });
    const requestedCauseCode = options.updates.lossCause?.code?.trim();
    const requestedCircumstanceCode = options.updates.lossCircumstances?.code?.trim();
    const causeChanged = Boolean(requestedCauseCode);
    const codes = resolveClaimCodes(
        motorClaimCodeMapping,
        requestedCauseCode || options.existingBody.claim.lossCause.code,
        requestedCircumstanceCode ||
            (causeChanged ? undefined : options.existingBody.claim.lossCircumstances.code)
    );
    updatedBody.claim.lossCause = {
        code: codes.lossCause.code,
        description: resolveClaimDescription(
            options.updates.lossCause?.description,
            codes.lossCause.description
        )
    };
    updatedBody.claim.lossCircumstances = {
        code: codes.lossCircumstance.code,
        description: resolveClaimDescription(
            options.updates.lossCircumstances?.description,
            codes.lossCircumstance.description
        )
    };
    updatedBody.claim.claimNumber = options.claimNumber;
    updatedBody.claim.policy.policyNumber = options.policyNumber;
    updatedBody.claim.updateTime = updateTime;
    if (
        options.updates.claimTotalPayments !== undefined ||
        options.updates.netIncurredTotal !== undefined
    ) {
        updatedBody.claim.claimTotalExpenseCosts.amount =
            updatedBody.claim.claimTotalPayments.amount + updatedBody.claim.netIncurredTotal.amount;
    }
    return updatedBody;
}

function buildMotorPartialUpdateBody(
    options: Extract<MotorClaimUpdateRequestData, { httpMethod: "PATCH" }>,
    updateTime: string
): ClaimsRequestBody {
    const partialClaim: Record<string, ClaimsJsonValue> = {
        claimNumber: options.claimNumber,
        policy: { policyNumber: options.policyNumber },
        updateTime
    };
    const { lossCause, lossCircumstances, ...otherUpdates } = options.updates;
    for (const [key, value] of Object.entries(otherUpdates)) {
        if (value !== undefined) partialClaim[key] = structuredClone(value);
    }

    const causeCode = lossCause?.code?.trim();
    const circumstanceCode = lossCircumstances?.code?.trim();
    if (causeCode) {
        const codes = resolveClaimCodes(motorClaimCodeMapping, causeCode, circumstanceCode);
        partialClaim.lossCause = {
            code: codes.lossCause.code,
            description: resolveClaimDescription(
                lossCause?.description,
                codes.lossCause.description
            )
        };
        partialClaim.lossCircumstances = {
            code: codes.lossCircumstance.code,
            description: resolveClaimDescription(
                lossCircumstances?.description,
                codes.lossCircumstance.description
            )
        };
    } else {
        if (lossCause?.description?.trim()) {
            partialClaim.lossCause = { description: lossCause.description };
        }
        if (circumstanceCode) {
            throw new Error(
                "A PATCH loss circumstance code requires lossCause.code so its mapping can be validated."
            );
        }
        if (lossCircumstances?.description?.trim()) {
            partialClaim.lossCircumstances = { description: lossCircumstances.description };
        }
    }

    return { claim: partialClaim };
}
