import { FrameworkError } from "../errors/framework-error";

import {
    createErrorRecord,
    reportErrorToConsole,
    persistErrorRecord
} from "../errors/error-reporter";

import type { RunContext } from "../context/context.types";

/**
 * A named finalization operation supplied by the
 * calling lifecycle component.
 *
 * Finalization operations must not replace native
 * Playwright resource ownership.
 */
export interface FinalizationOperation {
    readonly name: string;
    readonly execute: () => void | Promise<void>;
}

/**
 * Controlled finalization input contract.
 */
export interface PostExecutionOptions {
    readonly context: RunContext;
    readonly operations: readonly FinalizationOperation[];
}

/**
 * Immutable finalization result.
 *
 * Native execution outcomes remain separately owned
 * by Playwright and must not be overwritten.
 */
export interface FinalizationResult {
    readonly successful: boolean;
    readonly completedOperations: readonly string[];
    readonly failedOperations: readonly string[];
}

/**
 * Execute applicable finalization operations in order.
 *
 * Failure of one operation must not prevent subsequent
 * independent finalization operations from being attempted.
 *
 * Finalization failures are reported separately from
 * native execution failures.
 */
export async function postExecution(options: PostExecutionOptions): Promise<FinalizationResult> {
    const completedOperations: string[] = [];
    const failedOperations: string[] = [];
    for (const operation of options.operations) {
        try {
            await operation.execute();

            completedOperations.push(operation.name);
        } catch (cause) {
            failedOperations.push(operation.name);

            const error = new FrameworkError({
                category: "finalization",
                code: "FINALIZATION_OPERATION_FAILED",
                message: "A framework finalization operation failed.",
                details: {
                    operation: operation.name
                },
                cause
            });

            const record = createErrorRecord(error, options.context.identity.runId);

            reportErrorToConsole(record);

            try {
                await persistErrorRecord(record, {
                    json: options.context.artifacts.frameworkErrorsJson
                });
            } catch (persistenceError) {
                const diagnosticError =
                    persistenceError instanceof FrameworkError
                        ? persistenceError
                        : new FrameworkError({
                              category: "reporting",
                              code: "FRAMEWORK_ERROR_PERSISTENCE_FAILED",
                              message: "Unable to persist finalization diagnostics.",
                              cause: persistenceError
                          });

                reportErrorToConsole(
                    createErrorRecord(diagnosticError, options.context.identity.runId)
                );
            }
        }
    }

    return Object.freeze({
        successful: failedOperations.length === 0,
        completedOperations: Object.freeze(completedOperations),
        failedOperations: Object.freeze(failedOperations)
    });
}
