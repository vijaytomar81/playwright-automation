import type { PlaywrightWorkerOptions } from "@playwright/test";
import type { DataMode } from "../../dataLayer/types/dataLayer.types";

/**
 * Shared configuration values and contracts.
 *
 * Configuration contracts remain independent of runtime
 * resolution, execution context and consumer implementations.
 */

/** A configured hierarchy level is also its parameter name. */
export interface HierarchyLevel {
    readonly name: string;
    readonly required: boolean;
    readonly runIdentity?: "include" | "fallback" | "exclude";
    readonly runIdentityPlaceholder?: string;
}

export interface HierarchyTree {
    readonly [value: string]: HierarchyTree | readonly string[];
}
export type HierarchyGroups = Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
export type HierarchyParameter = string;

/**
 * Authoritative framework execution modes.
 */
export const EXECUTION_MODES = Object.freeze(["discovery", "execution"] as const);

export type ExecutionMode = (typeof EXECUTION_MODES)[number];

/**
 * Reuse the native Playwright browser contract.
 */
export type BrowserName = PlaywrightWorkerOptions["browserName"];

export interface HierarchyConfiguration {
    readonly levels: readonly HierarchyLevel[];
    readonly tree: HierarchyTree | readonly string[];
    readonly groups: HierarchyGroups;
}

export interface DiscoveryConfiguration {
    readonly automationRoots: readonly string[];
    readonly frameworkRoots: readonly string[];
    readonly approachDirectories: Readonly<Record<TestApproach, string>>;
    readonly matchingPatterns: readonly string[];
}

export interface FileReportingDestination {
    readonly path: string;
    readonly type: "file";
}

export interface DirectoryReportingDestination {
    readonly path: string;
    readonly type: "directory";
}

export interface ReportingDestinations {
    readonly frameworkErrors: FileReportingDestination;
    readonly html: DirectoryReportingDestination;
    readonly json: FileReportingDestination;
    readonly junit: FileReportingDestination;
    readonly artifacts: DirectoryReportingDestination;
    readonly allureResults: DirectoryReportingDestination;
    readonly allureReport: DirectoryReportingDestination;
    readonly testData: DirectoryReportingDestination;
    readonly dataGenerationLogs: FileReportingDestination;
    readonly emailBody: FileReportingDestination;
}

export interface ReportingConfiguration {
    readonly reportRoot: string;
    /** Number of days to retain configured report folders and execution run folders. */
    readonly retentionDays?: number;
    readonly unspecifiedValue: string;
    readonly destinations: ReportingDestinations;
}

export type DurationFormat =
    "hh:mm:ss.SSS" | "hh:mm:ss" | "mm:ss.SSS" | "mm:ss" | "hh:mm" | "ss.SSS" | "ss";

export interface DurationConfiguration {
    readonly format: DurationFormat;
}

export type OverallPassBasis = "firstAttempt" | "finalOutcome";

export interface OverallStatusConfiguration {
    /** firstAttempt excludes flaky passes from the numerator. */
    readonly passBasis: OverallPassBasis;
    /** Percentage from 0 to 100, compared before display rounding. */
    readonly stableThresholdPercent: number;
}

export interface WorkbookDiagnosticsConfiguration {
    readonly includeDataGenerationLogs: boolean;
    readonly includeFrameworkLogs: boolean;
}

export type ScenarioListLimit = number | "all";

export interface EmailTemplateColors {
    readonly brand: string;
    readonly headerText: string;
    readonly pageBackground: string;
    readonly surface: string;
    readonly text: string;
    readonly mutedText: string;
    readonly border: string;
    readonly link: string;
    readonly passed: string;
    readonly failed: string;
    readonly flaky: string;
    readonly skipped: string;
}

export interface EmailTemplateConfiguration {
    readonly failedScenarioLimit: ScenarioListLimit;
    readonly flakyScenarioLimit: ScenarioListLimit;
    readonly colors: EmailTemplateColors;
}

export interface ReportingSettings {
    readonly duration: DurationConfiguration;
    readonly overallStatus: OverallStatusConfiguration;
    readonly workbookDiagnostics: WorkbookDiagnosticsConfiguration;
    readonly emailTemplate: EmailTemplateConfiguration;
}

/**
 * Optional hierarchy defaults. Defaults do not satisfy
 * mandatory levels when hierarchy validation is enabled.
 */
export type HierarchyDefaults = Readonly<Partial<Record<string, string>>>;

/**
 * Environment-specific configuration.
 */
export interface EnvironmentDefinition {
    readonly application?: Readonly<Record<string, string>>;
    readonly authentication?: Readonly<Record<string, string>>;
    readonly api?: Readonly<Record<string, string>>;
}

/**
 * Centrally extensible environment definitions.
 */
export type EnvironmentConfiguration = Readonly<Record<string, EnvironmentDefinition>>;

/**
 * Browser-specific configuration.
 *
 * Additional native browser settings are introduced
 * only when required by approved functionality.
 */
export type BrowserDefinition = Readonly<Record<string, never>>;

/**
 * Supported browser selection sources.
 */
export const BROWSER_SELECTION_SOURCES = Object.freeze([
    "testCase",
    "execution",
    "default"
] as const);

export type BrowserSelectionSource = (typeof BROWSER_SELECTION_SOURCES)[number];

/**
 * Centralized browser configuration and selection policies.
 */
export interface BrowserConfiguration {
    readonly browsers: Readonly<Partial<Record<BrowserName, BrowserDefinition>>>;
    readonly defaultBrowser: BrowserName;
    readonly selectionPriority: readonly BrowserSelectionSource[];
}

/**
 * Centralized execution configuration and policies.
 */
export interface ExecutionConfiguration {
    readonly hierarchyDefaults: HierarchyDefaults;
    readonly defaultMode: ExecutionMode;
    readonly defaultApproach: TestApproach;
    readonly defaultGenerateData: GenerateDataPolicy;
    readonly defaultDataMode: DataMode;
}

/** Resolved action for obtaining JSON data from the Data Layer. */
export type GenerateDataPolicy = "generate" | "reuse" | "reuseOrGenerate";

/**
 * Supported consumer test implementation approaches.
 */
export const TEST_APPROACHES = Object.freeze(["specDriven", "dataDriven"] as const);

export type TestApproach = (typeof TEST_APPROACHES)[number];

/**
 * Supported internal operation scopes.
 *
 * Operation scope is determined by the native Playwright
 * configuration entry point, not by execution parameters.
 */
export const OPERATION_SCOPES = Object.freeze(["automation", "framework"] as const);

export type OperationScope = (typeof OPERATION_SCOPES)[number];
