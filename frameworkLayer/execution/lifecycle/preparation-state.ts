import { FrameworkError } from "../errors/framework-error";

const KEY = "FRAMEWORK_EXECUTION_PREPARATION";

interface PreparationState {
    readonly reportPath?: string;
    readonly failureCode?: string;
    readonly failed: boolean;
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

export function preparationFailure(
    state: PreparationState,
    runDiagnosticsPath = state.reportPath
): FrameworkError {
    return new FrameworkError({
        category: "initialization",
        code: state.reportPath ? "DATA_PREPARATION_FAILED" : "EXECUTION_PREPARATION_FAILED",
        message: "Required execution data preparation failed.",
        details: {
            ...(runDiagnosticsPath ? { diagnosticsPath: runDiagnosticsPath } : {}),
            ...(state.failureCode ? { preparationCode: state.failureCode } : {})
        }
    });
}
