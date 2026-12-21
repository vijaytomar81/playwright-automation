/** Reporting-specific choices available to the central configuration. */
export const duration = Object.freeze({
    hhmmssSSS: "hh:mm:ss.SSS",
    hhmmss: "hh:mm:ss",
    hhmm: "hh:mm",
    mmssSSS: "mm:ss.SSS",
    mmss: "mm:ss",
    ssSSS: "ss.SSS",
    ss: "ss"
} as const);

export const durationFormats = Object.freeze([
    duration.hhmmssSSS,
    duration.hhmmss,
    duration.hhmm,
    duration.mmssSSS,
    duration.mmss,
    duration.ssSSS,
    duration.ss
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
