import type { BrowserName, TestApproach } from "@config/execution/execution.types";

/**
 * Optional metadata supplied by a consumer test implementation.
 *
 * TestCaseId is optional for spec-driven tests and mandatory
 * for data-driven tests.
 *
 * Hierarchy ownership is resolved through the execution registry.
 */
export interface TestMetadata {
    readonly testCaseId?: string;
    readonly browser?: BrowserName;
}

/**
 * Business test identity with native Playwright correlation.
 *
 * When TestCaseId is available, configured hierarchy levels and
 * TestCaseId define the logical test identity.
 *
 * Otherwise, native Playwright identity provides internal
 * identification without generating an artificial TestCaseId.
 */
export interface LogicalTestIdentity {
    readonly [level: string]: string | undefined;
    readonly testCaseId?: string;
    readonly nativeTestId: string;
}

/**
 * Business test metadata resolved during discovery.
 */
export interface ResolvedTestMetadata {
    readonly identity: LogicalTestIdentity;
    readonly approach: TestApproach;
    readonly browserName: BrowserName;
}
