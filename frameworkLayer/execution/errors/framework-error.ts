/**
 * Supported framework error categories.
 */
export const FRAMEWORK_ERROR_CATEGORIES = Object.freeze([
    "configuration",
    "validation",
    "initialization",
    "discovery",
    "planning",
    "execution",
    "finalization",
    "reporting"
] as const);

export type FrameworkErrorCategory = (typeof FRAMEWORK_ERROR_CATEGORIES)[number];

/**
 * Structured, non-sensitive diagnostic information.
 */
export type FrameworkErrorDetails = Readonly<Record<string, string | number | boolean | null>>;

/**
 * Framework error construction contract.
 */
export interface FrameworkErrorOptions {
    readonly category: FrameworkErrorCategory;
    readonly code: string;
    readonly message: string;
    readonly details?: FrameworkErrorDetails;
    readonly cause?: unknown;
}

/**
 * Standard framework-level error.
 *
 * Preserves native Error behaviour while providing structured
 * information for framework diagnostics and reporting.
 */
export class FrameworkError extends Error {
    readonly category: FrameworkErrorCategory;
    readonly code: string;
    readonly details: FrameworkErrorDetails;

    constructor(options: FrameworkErrorOptions) {
        super(options.message, { cause: options.cause });

        this.name = "FrameworkError";
        this.category = options.category;
        this.code = options.code;
        this.details = Object.freeze({ ...options.details });
    }
}
