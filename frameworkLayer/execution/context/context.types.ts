import type { BrowserName, OperationScope } from "@config/execution/execution.types";

import type { ArtifactPaths } from "../artifacts/artifact-paths";

import type {
    ExecutionParameterInputs,
    HierarchyCombination,
    ResolvedExecutionParameters
} from "../parameters/parameter.types";

/**
 * Authoritative identity of an independent execution run.
 */
export interface RunIdentity {
    readonly runId: string;
    readonly startedAt: string;
}

/**
 * Immutable configuration context used for native
 * Playwright configuration and test discovery.
 *
 * Independent of execution identity and artifact
 * preservation destinations.
 */
export interface ConfigurationContext {
    readonly operationScope: OperationScope;
    readonly requestedParameters: ExecutionParameterInputs;
    readonly resolvedParameters: ResolvedExecutionParameters;
}

/**
 * Immutable context for an independent execution.
 *
 * Extends the resolved configuration with execution
 * identity and final artifact destinations.
 */
export interface RunContext extends ConfigurationContext {
    readonly identity: RunIdentity;
    readonly artifacts: ArtifactPaths;
}

/**
 * Native Playwright worker identity.
 *
 * workerIndex identifies a worker process.
 * parallelIndex identifies its parallel execution slot.
 */
export interface WorkerIdentity {
    readonly workerIndex: number;
    readonly parallelIndex: number;
}

/**
 * Immutable worker-level execution context.
 *
 * Native Playwright remains responsible for browser
 * ownership and worker resource management.
 */
export interface WorkerContext {
    readonly run: RunContext;
    readonly identity: WorkerIdentity;
    readonly browserName: BrowserName;
}

/**
 * Native Playwright test execution-attempt identity.
 *
 * Native test identity remains separate from
 * consumer test identity.
 */
export interface TestAttemptIdentity {
    readonly testId: string;
    readonly retry: number;
    readonly repeatEachIndex: number;
}

/**
 * Immutable test-level execution context.
 *
 * Actual browser information is obtained from
 * native Playwright runtime fixtures.
 *
 * Business-specific metadata is optional for
 * independent framework verification.
 */
export interface TestContext {
    readonly worker: WorkerContext;
    readonly identity: TestAttemptIdentity;
    readonly hierarchy?: HierarchyCombination;
    readonly testCaseId?: string;
    readonly browserName: BrowserName;
    readonly browserVersion: string;
}
