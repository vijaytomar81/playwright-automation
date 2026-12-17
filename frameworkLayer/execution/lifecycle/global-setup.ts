import { requireConfigurationContext } from "../context/context-propagation";

import {
    resolveOperationRequirements,
    validateExecutionParameters
} from "../parameters/parameter-resolver";

import { validateExecutionMode } from "./initialize-execution";
import { preparationFailure, readPreparationState } from "./preparation-state";

/**
 * Validate configuration at the native Playwright
 * global setup boundary.
 *
 * Native discovery permits omitted hierarchy parameters.
 * Native execution enforces mandatory requirements.
 *
 * Independent execution preparation and finalization
 * remain coordinated by the framework execution reporter.
 */
export default function globalSetup(): void {
    const configuration = requireConfigurationContext();

    validateExecutionMode(configuration);

    const requirements = resolveOperationRequirements(
        configuration.operationScope === "automation",
        configuration.resolvedParameters.mode.value
    );

    validateExecutionParameters(configuration.requestedParameters, requirements);
    const preparation = readPreparationState();
    if (preparation?.failed && !preparation.failedChannels?.length) {
        throw preparationFailure(preparation);
    }
}
