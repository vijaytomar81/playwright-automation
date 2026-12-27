export interface ClaimCodeMapping {
    readonly defaultLossCauseCode: string;
    readonly causes: Readonly<
        Record<
            string,
            {
                readonly defaultDescription: string;
                readonly lossCauseDescriptions: readonly string[];
                readonly defaultCircumstanceCode: string;
                readonly circumstances: Readonly<
                    Record<
                        string,
                        {
                            readonly defaultDescription: string;
                            readonly descriptions: readonly string[];
                        }
                    >
                >;
            }
        >
    >;
}

export interface ResolvedClaimCodes {
    readonly lossCause: { readonly code: string; readonly description: string };
    readonly lossCircumstance: { readonly code: string; readonly description: string };
}

/** Use supplied nonblank free text, otherwise keep the code-mapped description. */
export function resolveClaimDescription(
    description: string | undefined,
    mappedDescription: string
): string {
    return description?.trim() ? description : mappedDescription;
}

export function resolveClaimCodes(
    mapping: ClaimCodeMapping,
    lossCauseCode?: string,
    lossCircumstanceCode?: string
): ResolvedClaimCodes {
    const resolvedCauseCode = lossCauseCode || mapping.defaultLossCauseCode;
    const cause = mapping.causes[resolvedCauseCode];
    if (!cause) {
        throw new Error(`Unsupported loss cause code: ${resolvedCauseCode}.`);
    }

    const resolvedCircumstanceCode = lossCircumstanceCode || cause.defaultCircumstanceCode;
    if (!resolvedCircumstanceCode) {
        if (lossCircumstanceCode) {
            throw new Error(
                `Loss cause ${resolvedCauseCode} does not allow circumstance code ${lossCircumstanceCode}.`
            );
        }
        return {
            lossCause: { code: resolvedCauseCode, description: cause.defaultDescription },
            lossCircumstance: { code: "", description: "" }
        };
    }

    const circumstance = cause.circumstances[resolvedCircumstanceCode];
    if (circumstance === undefined) {
        const allowed = Object.keys(cause.circumstances);
        throw new Error(
            `Circumstance code ${resolvedCircumstanceCode} is not valid for loss cause ${resolvedCauseCode}. ` +
                `Allowed values: ${allowed.join(", ") || "none"}.`
        );
    }

    return {
        lossCause: { code: resolvedCauseCode, description: cause.defaultDescription },
        lossCircumstance: {
            code: resolvedCircumstanceCode,
            description: circumstance.defaultDescription
        }
    };
}
