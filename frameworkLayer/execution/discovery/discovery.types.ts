import type { BrowserName, TestApproach } from "@config/execution/execution.types";

import type { HierarchyCombination } from "../parameters/parameter.types";

/**
 * Optional metadata supplied by a business test implementation.
 *
 * TestCaseId is optional for spec-driven tests and mandatory
 * for data-driven tests.
 *
 * Hierarchy ownership is resolved through the execution registry.
 */
export interface BusinessTestMetadata {
    readonly testCaseId?: string;
    readonly browser?: BrowserName;
}

/**
 * Business test identity with native Playwright correlation.
 *
 * When TestCaseId is available, the business hierarchy and
 * TestCaseId define the logical business identity.
 *
 * Otherwise, native Playwright identity provides internal
 * identification without generating an artificial TestCaseId.
 */
export interface LogicalTestIdentity extends HierarchyCombination {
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
