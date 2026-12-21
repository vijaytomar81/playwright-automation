/** Reporting-specific choices available to the central configuration. */
export const duration = Object.freeze({
    hh: Object.freeze({
        mm: Object.freeze({
            ss: Object.freeze({
                SSS: "hh:mm:ss.SSS",
                plain: "hh:mm:ss"
            }),
            plain: "hh:mm"
        })
    }),
    mm: Object.freeze({
        ss: Object.freeze({
            SSS: "mm:ss.SSS",
            plain: "mm:ss"
        })
    }),
    ss: Object.freeze({
        SSS: "ss.SSS",
        plain: "ss"
    })
} as const);

export const durationFormats = Object.freeze([
    duration.hh.mm.ss.SSS,
    duration.hh.mm.ss.plain,
    duration.hh.mm.plain,
    duration.mm.ss.SSS,
    duration.mm.ss.plain,
    duration.ss.SSS,
    duration.ss.plain
]);

export type DurationFormat = (typeof durationFormats)[number];

/** Supported overall pass-counting bases. */
export const overallPassBasis = Object.freeze({
    firstAttempt: "firstAttempt",
    finalOutcome: "finalOutcome"
} as const);

export type OverallPassBasis = (typeof overallPassBasis)[keyof typeof overallPassBasis];

/** Common scenario-list choices; any positive integer is also valid. */
export const scenarioLimit = Object.freeze({
    all: "all",
    top10: 10,
    top20: 20
} as const);
