/**
 * Supported framework error categories.
 */
export type FrameworkErrorCategory =
    | "configuration"
    | "validation"
    | "initialization"
    | "discovery"
    | "planning"
    | "execution"
    | "finalization"
    | "reporting";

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
