/** Supported elapsed-time display formats. */
export const durationFormats = [
    "hh:mm:ss.SSS",
    "hh:mm:ss",
    "mm:ss.SSS",
    "mm:ss",
    "hh:mm",
    "ss.SSS",
    "ss"
] as const;

export type DurationFormat = (typeof durationFormats)[number];

export interface DurationConfiguration {
    readonly format: DurationFormat;
}

/** Applies to Summary and execution worksheet durations. */
export const durationConfig: DurationConfiguration = {
    format: "hh:mm:ss.SSS"
};
