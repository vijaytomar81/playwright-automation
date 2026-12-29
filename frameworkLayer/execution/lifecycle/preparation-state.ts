import { FrameworkError } from "../errors/framework-error";

const KEY = "FRAMEWORK_EXECUTION_PREPARATION";

export interface FailedPreparationChannel {
    readonly business: string;
    readonly brand: string;
    readonly product: string;
    readonly channel: string;
    readonly dataMode: string;
    readonly reason: string;
}

/** Resolved JSON output prepared for one hierarchy, channel and data mode. */
export interface PreparedDataFile {
    readonly business: string;
    readonly brand: string;
    readonly product: string;
    readonly channel: string;
    readonly dataMode: string;
    readonly path: string;
}

export interface PreparationState {
    readonly reportPath?: string;
    readonly failureCode?: string;
    readonly failed: boolean;
    readonly failedChannels?: readonly FailedPreparationChannel[];
    readonly preparedDataFiles?: readonly PreparedDataFile[];
}

/** Publish only the diagnostics produced by this execution configuration. */
export function clearPreparationState(environment: NodeJS.ProcessEnv = process.env): void {
    delete environment[KEY];
}

export function publishPreparationState(
    state: PreparationState,
    environment: NodeJS.ProcessEnv = process.env
): void {
    environment[KEY] = JSON.stringify(state);
}

export function readPreparationState(
    environment: NodeJS.ProcessEnv = process.env
): PreparationState | undefined {
    const serialized = environment[KEY];
    if (!serialized) return undefined;
    try {
        const value: unknown = JSON.parse(serialized);
        if (
            value &&
            typeof value === "object" &&
            "failed" in value &&
            typeof value.failed === "boolean" &&
            (!("reportPath" in value) || typeof value.reportPath === "string") &&
            (!("failureCode" in value) || typeof value.failureCode === "string") &&
            (!("preparedDataFiles" in value) ||
                (Array.isArray(value.preparedDataFiles) &&
                    value.preparedDataFiles.every(isPreparedDataFile))) &&
            (!("failedChannels" in value) ||
                (Array.isArray(value.failedChannels) &&
                    value.failedChannels.every(isFailedPreparationChannel))) &&
            (value.failed || ("reportPath" in value && typeof value.reportPath === "string"))
        ) {
            return value as PreparationState;
        }
    } catch {
        // Invalid propagated state must never be treated as a successful preparation.
    }
    throw new FrameworkError({
        category: "initialization",
        code: "INVALID_PREPARATION_STATE",
        message: "The execution preparation state is invalid."
    });
}

function isFailedPreparationChannel(value: unknown): value is FailedPreparationChannel {
    if (typeof value !== "object" || value === null) return false;
    return (
        "business" in value &&
        typeof value.business === "string" &&
        "brand" in value &&
        typeof value.brand === "string" &&
        "product" in value &&
        typeof value.product === "string" &&
        "channel" in value &&
        typeof value.channel === "string" &&
        "dataMode" in value &&
        typeof value.dataMode === "string" &&
        "reason" in value &&
        typeof value.reason === "string"
    );
}

function isPreparedDataFile(value: unknown): value is PreparedDataFile {
    if (typeof value !== "object" || value === null) return false;
    return (
        "business" in value &&
        typeof value.business === "string" &&
        "brand" in value &&
        typeof value.brand === "string" &&
        "product" in value &&
        typeof value.product === "string" &&
        "channel" in value &&
        typeof value.channel === "string" &&
        "dataMode" in value &&
        typeof value.dataMode === "string" &&
        "path" in value &&
        typeof value.path === "string"
    );
}

export function preparationFailure(
    state: PreparationState,
    runDiagnosticsPath = state.reportPath
): FrameworkError {
    return new FrameworkError({
        category: "initialization",
        code: state.reportPath ? "DATA_PREPARATION_FAILED" : "EXECUTION_PREPARATION_FAILED",
        message: state.failedChannels?.length
            ? "No selected channel has usable prepared data."
            : "Required execution data preparation failed.",
        details: {
            ...(runDiagnosticsPath ? { diagnosticsPath: runDiagnosticsPath } : {}),
            ...(state.failureCode ? { preparationCode: state.failureCode } : {})
        }
    });
}
