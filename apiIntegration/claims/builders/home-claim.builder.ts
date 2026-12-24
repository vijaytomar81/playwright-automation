import type {
    ClaimsDeepPartial,
    ClaimsJsonValue,
    ClaimsRequestBody,
    MaterializedClaimsTemplate,
    HomeClaimRequestBody,
    HomeClaimUpdateRequestData,
    MotorFaultRating
} from "../core/claims.types";
import {
    homeClaimCodeMapping,
    type HomeLossCauseCode,
    type HomeLossCircumstanceCode
} from "../loss-code-mappings/home-claim-code.mapping";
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
import { homeClaimTemplate } from "../templates/home-claim.template";

export interface HomeClaimOptions {
    readonly lossDate?: string;
    readonly lvFaultRating?: MotorFaultRating;
    readonly policyNumber: string;
    readonly reportedDate?: string;
    readonly updateTime?: string;
    readonly lossCauseCode?: HomeLossCauseCode;
    readonly lossCircumstanceCode?: HomeLossCircumstanceCode;
    /** Optional request fields override the corresponding Home template values. */
    readonly overrides?: ClaimsDeepPartial<HomeClaimRequestBody>;
}

/** Build the Home request; policy is required and optional values receive defaults. */
export function createHomeClaimRequestBody(options: HomeClaimOptions): HomeClaimRequestBody {
    const claimNumber = generateClaimNumber();
    const lvFaultRating = options.lvFaultRating || "1";
    const dateTimes = resolveClaimDateTimes(options);
    assertRequiredClaimValues({
        ClaimNumber: claimNumber,
        LossDate: dateTimes.lossDate,
        LVFaultRatingView: lvFaultRating,
        PolicyNumber: options.policyNumber,
        ReportedDate: dateTimes.reportedDate,
        UpdateTime: dateTimes.updateTime
    });

    const body = mergeClaimTemplate(
        homeClaimTemplate,
        options.overrides as ClaimsDeepPartial<MaterializedClaimsTemplate<typeof homeClaimTemplate>>
    ) as unknown as HomeClaimRequestBody;
    const codes = resolveClaimCodes(
        homeClaimCodeMapping,
        options.lossCauseCode,
        options.lossCircumstanceCode
    );

    body.Claim.ClaimNumber = claimNumber;
    body.Claim.LossDate = dateTimes.lossDate;
    body.Claim.LVFaultRatingView = lvFaultRating;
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
    body.Claim.ClaimTotalExpenseCosts.Amount = calculateHomeClaimExpenseTotal(body);

    return body;
}

/** Apply Home claim updates, preserve untouched fields, and resolve mapped code descriptions. */
export function buildHomeClaimUpdateRequestBody(
    options: HomeClaimUpdateRequestData
): ClaimsRequestBody {
    const updateTime = resolveClaimUpdateTime(options.updateTime);
    assertRequiredClaimValues(
        {
            claimNumber: options.claimNumber,
            policyNumber: options.policyNumber,
            updateTime
        },
        "Home claim update"
    );
    assertAllowedClaimUpdateFields(
        options.updates,
        getClaimTemplatePaths(homeClaimTemplate.Claim, "updateable"),
        "Home"
    );
    assertClaimUpdateHasValues(options.updates, "Home");
    if (options.httpMethod === "PATCH") {
        return buildHomePartialUpdateBody(options, updateTime);
    }

    if (options.existingBody.Claim.ClaimNumber !== options.claimNumber) {
        throw new Error("Update claim number must match the existing request body.");
    }
    if (options.existingBody.Claim.Policy.PolicyNumber !== options.policyNumber) {
        throw new Error("Update policy number must match the existing request body.");
    }

    const updatedBody = mergeClaimRequestBody(options.existingBody, {
        Claim: options.updates as ClaimsDeepPartial<HomeClaimRequestBody["Claim"]>
    });
    const requestedCauseCode = options.updates.LossCause?.Code?.trim();
    const requestedCircumstanceCode = options.updates.LossCircumstances_Ext?.Code?.trim();
    const causeChanged = Boolean(requestedCauseCode);
    const codes = resolveClaimCodes(
        homeClaimCodeMapping,
        requestedCauseCode || options.existingBody.Claim.LossCause.Code,
        requestedCircumstanceCode ||
            (causeChanged ? undefined : options.existingBody.Claim.LossCircumstances_Ext.Code)
    );
    updatedBody.Claim.LossCause = {
        Code: codes.lossCause.code,
        Description: resolveClaimDescription(
            options.updates.LossCause?.Description,
            codes.lossCause.description
        )
    };
    updatedBody.Claim.LossCircumstances_Ext = {
        Code: codes.lossCircumstance.code,
        Description: resolveClaimDescription(
            options.updates.LossCircumstances_Ext?.Description,
            codes.lossCircumstance.description
        )
    };
    updatedBody.Claim.ClaimNumber = options.claimNumber;
    updatedBody.Claim.Policy.PolicyNumber = options.policyNumber;
    updatedBody.Claim.UpdateTime = updateTime;
    if (
        options.updates.ClaimTotalPayments !== undefined ||
        options.updates.NetIncurredTotal !== undefined ||
        options.updates.OpenRecoveryReservesAmount !== undefined ||
        options.updates.RecoveriesAmount !== undefined
    ) {
        updatedBody.Claim.ClaimTotalExpenseCosts.Amount =
            calculateHomeClaimExpenseTotal(updatedBody);
    }
    return updatedBody;
}

function buildHomePartialUpdateBody(
    options: Extract<HomeClaimUpdateRequestData, { httpMethod: "PATCH" }>,
    updateTime: string
): ClaimsRequestBody {
    const partialClaim: Record<string, ClaimsJsonValue> = {
        ClaimNumber: options.claimNumber,
        Policy: { PolicyNumber: options.policyNumber },
        UpdateTime: updateTime
    };
    const { LossCause, LossCircumstances_Ext, ...otherUpdates } = options.updates;
    for (const [key, value] of Object.entries(otherUpdates)) {
        if (value !== undefined) partialClaim[key] = structuredClone(value);
    }

    const causeCode = LossCause?.Code?.trim();
    const circumstanceCode = LossCircumstances_Ext?.Code?.trim();
    if (causeCode) {
        const codes = resolveClaimCodes(homeClaimCodeMapping, causeCode, circumstanceCode);
        partialClaim.LossCause = {
            Code: codes.lossCause.code,
            Description: resolveClaimDescription(
                LossCause?.Description,
                codes.lossCause.description
            )
        };
        partialClaim.LossCircumstances_Ext = {
            Code: codes.lossCircumstance.code,
            Description: resolveClaimDescription(
                LossCircumstances_Ext?.Description,
                codes.lossCircumstance.description
            )
        };
    } else {
        if (LossCause?.Description?.trim()) {
            partialClaim.LossCause = { Description: LossCause.Description };
        }
        if (circumstanceCode) {
            throw new Error(
                "A PATCH loss circumstance code requires LossCause.Code so its mapping can be validated."
            );
        }
        if (LossCircumstances_Ext?.Description?.trim()) {
            partialClaim.LossCircumstances_Ext = {
                Description: LossCircumstances_Ext.Description
            };
        }
    }
    if (LossCircumstances_Ext?.Description?.trim() && causeCode) {
        partialClaim.LossCircumstances_Ext = {
            ...(partialClaim.LossCircumstances_Ext as Record<string, ClaimsJsonValue>),
            Description: LossCircumstances_Ext.Description
        };
    }

    return { Claim: partialClaim };
}

function calculateHomeClaimExpenseTotal(body: HomeClaimRequestBody): string {
    const amounts = [
        body.Claim.ClaimTotalPayments.Amount,
        body.Claim.NetIncurredTotal.Amount,
        body.Claim.OpenRecoveryReservesAmount,
        body.Claim.RecoveriesAmount
    ].map((value) => Number(value));

    if (amounts.some((amount) => !Number.isFinite(amount))) {
        throw new Error(
            "Home claim expense total requires numeric payment, incurred, reserve, and recovery amounts."
        );
    }
    return amounts.reduce((total, amount) => total + amount, 0).toFixed(2);
}
