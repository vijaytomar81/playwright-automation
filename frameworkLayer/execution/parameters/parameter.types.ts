import type {
    BrowserName,
    ExecutionMode,
    GenerateDataPolicy,
    TestApproach,
    HierarchyParameter
} from "@config/execution/execution.types";
import type { DataMode } from "@data/types/dataLayer.types";

/**
 * Supported parameter value sources.
 */
export type ParameterSource = "explicit" | "environment" | "default";

/**
 * Raw hierarchy parameter inputs before normalization
 * and validation.
 */
export type RawHierarchyParameters = Readonly<Partial<Record<HierarchyParameter, string>>>;

/**
 * Raw execution parameter inputs.
 *
 * Values remain strings until validated against the
 * authoritative configuration.
 */
export type RawExecutionParameters = RawHierarchyParameters & {
    readonly environment?: string;
    readonly browser?: string;
    readonly mode?: string;
    readonly approach?: string;
    readonly generateData?: string;
    readonly dataMode?: string;
    readonly repeat?: string;
};

/**
 * Independent execution parameter input sources.
 */
export interface ExecutionParameterInputs {
    readonly explicit: RawExecutionParameters;
    readonly environment: RawExecutionParameters;
}

/**
 * Resolved parameter value and its originating source.
 */
export interface ResolvedParameter<T, TSource extends string = ParameterSource> {
    readonly value: T;
    readonly source: TSource;
}

/**
 * Browser-specific parameter sources.
 *
 * Test-case browser selection is independent of other
 * execution parameter sources.
 */
export type BrowserParameterSource = ParameterSource | "testCase";

/**
 * Resolved browser selection and its originating source.
 */
export type ResolvedBrowserParameter = ResolvedParameter<BrowserName, BrowserParameterSource>;

/**
 * Resolved hierarchy parameter values.
 *
 * Omitted optional parameters remain unrestricted.
 */
export type ResolvedHierarchyParameters = Readonly<
    Partial<Record<HierarchyParameter, ResolvedParameter<string>>>
>;

/**
 * Canonical supported hierarchy combination.
 */
export interface HierarchyCombination {
    readonly [level: string]: string;
}

/**
 * Resolved hierarchy scope.
 *
 * Requested parameters and matching supported combinations
 * remain distinct.
 */
export interface ResolvedHierarchyScope {
    readonly levels: readonly string[];
    readonly parameters: ResolvedHierarchyParameters;
    readonly combinations: readonly HierarchyCombination[];
}

/**
 * Environment requirement for the current framework operation.
 */
export interface ParameterResolutionRequirements {
    readonly hierarchyRequired: boolean;
    readonly environmentRequired: boolean;
}

/**
 * Consolidated resolved execution parameters.
 *
 * Browser selection represents the execution-level fallback,
 * not the actual browser used by an individual test.
 */
export interface ResolvedExecutionParameters {
    readonly hierarchy: ResolvedHierarchyScope;
    readonly environment?: ResolvedParameter<string>;
    readonly browser: ResolvedParameter<BrowserName>;
    readonly mode: ResolvedParameter<ExecutionMode>;
    readonly approach: ResolvedParameter<TestApproach>;
    readonly generateData: ResolvedParameter<GenerateDataPolicy>;
    readonly dataMode: ResolvedParameter<DataMode>;
    readonly repeat: ResolvedParameter<number>;
}
