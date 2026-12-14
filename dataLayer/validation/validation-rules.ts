import type { DataValidationCategory, DataValidationIssue } from "./validation.types";

export type ValidationSeverity = "warning" | "error";

export interface ValidationRuleDefinition {
    readonly enabled: boolean;
    readonly severity:
        ValidationSeverity | ((context: Readonly<Record<string, unknown>>) => ValidationSeverity);
    readonly summary: string;
}

type RuleDefinitionsByCategory = Readonly<
    Record<DataValidationCategory, Readonly<Record<string, ValidationRuleDefinition>>>
>;

/**
 * Authoritative registry for every Data Layer validation issue.
 * Category is determined by the containing object. Validators must create
 * issues through createValidationIssue so unregistered or disabled rules
 * cannot emit diagnostics.
 */
export const validationRuleCatalog = Object.freeze({
    "workbook-structure": {
        DATA_WORKBOOK_MISSING: {
            enabled: true,
            severity: "warning",
            summary: "An expected workbook is unavailable."
        },
        DATA_WORKBOOK_READ_FAILED: {
            enabled: true,
            severity: "error",
            summary: "A discovered workbook could not be read."
        },
        DATA_WORKSHEET_DESCRIPTORS_MISSING: {
            enabled: true,
            severity: "error",
            summary: "The Business area and Field to complete descriptors are missing or misplaced."
        },
        DATA_CASE_ID_MISSING: {
            enabled: true,
            severity: "warning",
            summary: "A populated case column has no Case ID."
        },
        DATA_CHANNEL_SHEET_MISSING: {
            enabled: true,
            severity: "warning",
            summary: "A configured channel worksheet is missing."
        },
        DATA_OUTPUT_NOT_GENERATED: {
            enabled: true,
            severity: "warning",
            summary: "Fresh output was not generated for the requested channel."
        },
        DATA_NO_WORKBOOKS_DISCOVERED: {
            enabled: true,
            severity: "error",
            summary: "No input workbook was found for the selected generation scope."
        },
        DATA_WORKBOOK_NO_CONFIGURED_CHANNELS: {
            enabled: true,
            severity: "error",
            summary: "The workbook has no worksheet matching a configured channel."
        },
        DATA_GENERATION_PROCESS_FAILED: {
            enabled: true,
            severity: "error",
            summary: "The data generation process failed."
        }
    },
    "schema-matching": {
        DATA_PRODUCT_SCHEMA_MISSING: {
            enabled: true,
            severity: "error",
            summary: "The selected product has no registered schema."
        },
        DATA_WORKSHEET_FIELD_DUPLICATE: {
            enabled: true,
            severity: "error",
            summary: "A schema field is listed more than once in a channel worksheet."
        },
        DATA_WORKSHEET_SCHEMA_FIELD_MISSING: {
            enabled: true,
            severity: "error",
            summary: "A schema field is missing from a channel worksheet."
        },
        DATA_WORKSHEET_FIELD_UNKNOWN: {
            enabled: true,
            severity: "warning",
            summary: "A populated workbook field is not defined by the schema."
        }
    },
    "case-values": {
        DATA_CASE_ID_DUPLICATE_SUFFIXED: {
            enabled: true,
            severity: "warning",
            summary: "A duplicate generated Case ID received a suffix."
        },
        DATA_CHANNEL_NO_VALID_CASES: {
            enabled: true,
            severity: "warning",
            summary: "No valid cases were produced for a channel."
        },
        DATA_EXECUTION_FLAG_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "An Excel executionFlag value is not blank, Y, or N."
        },
        DATA_EXECUTION_COUNT_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "An Excel executionCount value is not a positive integer."
        },
        DATA_REPEAT_COUNT_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A repeated-section count is invalid or exceeds its schema maximum."
        },
        DATA_ENABLED_REPEAT_SECTION_EMPTY: {
            enabled: true,
            severity: "warning",
            summary: "An enabled repeated section has no items."
        },
        DATA_TOOL_PAYLOAD_EMPTY: {
            enabled: true,
            severity: "warning",
            summary: "A tool-based case has no PCW payload."
        },
        DATA_TOOL_NO_PAYLOAD_CASES: {
            enabled: true,
            severity: "error",
            summary: "A tool-based channel has no cases with a PCW payload."
        }
    },
    "json-structure": {
        JSON_DOCUMENT_INVALID: {
            enabled: true,
            severity: "error",
            summary: "The JSON document is not an object."
        },
        JSON_SCHEMA_VERSION_INVALID: {
            enabled: true,
            severity: "error",
            summary: "The JSON schema version is unsupported."
        },
        JSON_TEST_CASES_INVALID: {
            enabled: true,
            severity: "error",
            summary: "The JSON testCases value is not an array."
        },
        JSON_TOTAL_TEST_CASE_INVALID: {
            enabled: true,
            severity: "error",
            summary: "The JSON totalTestCase value is missing or inconsistent with testCases."
        },
        JSON_CASE_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A test case is not an object."
        },
        JSON_CASE_ID_DUPLICATE: {
            enabled: true,
            severity: "warning",
            summary: "JSON testCaseId values are duplicated."
        },
        JSON_TEST_INFO_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A case has no valid testInfo object."
        },
        JSON_EXECUTION_FLAG_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "JSON executionFlag is not boolean."
        },
        JSON_EXECUTION_COUNT_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "JSON executionCount is not a positive integer."
        },
        JSON_CASE_ID_CHANNEL_PREFIX_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A JSON Case ID does not have its channel prefix."
        },
        JSON_CASE_DATA_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A case has no valid product data object."
        },
        JSON_SCHEMA_FIELD_TYPE_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A JSON schema field has the wrong type."
        },
        JSON_REPEAT_ARRAY_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A repeated collection is not an array."
        },
        JSON_REPEAT_COUNT_MISMATCH: {
            enabled: true,
            severity: "warning",
            summary: "A repeated collection length does not match its count field."
        },
        JSON_REPEAT_MAX_EXCEEDED: {
            enabled: true,
            severity: "warning",
            summary: "A repeated collection exceeds its schema maximum."
        },
        JSON_REPEAT_ITEM_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A repeated collection item is not an object."
        },
        JSON_SCHEMA_OBJECT_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A nested schema value is not an object."
        },
        JSON_TEST_METADATA_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "Generated testMetaData is missing or malformed."
        },
        JSON_FILE_UNREADABLE: {
            enabled: true,
            severity: "error",
            summary: "An existing JSON file is missing, unreadable, or malformed."
        },
        DATA_JSON_MISSING: {
            enabled: true,
            severity: "error",
            summary: "A required existing JSON file is missing."
        },
        DATA_JSON_HAS_NO_VALID_CASES: {
            enabled: true,
            severity: "warning",
            summary: "A JSON file contains no eligible test cases."
        }
    },
    "hierarchy-compatibility": {
        DATA_CHANNEL_NOT_CONFIGURED: {
            enabled: true,
            severity: "error",
            summary: "The requested channel is not configured for the selected hierarchy."
        },
        DATA_CASE_CHANNEL_INVALID: {
            enabled: true,
            severity: (details) => (details.selectedChannelSheet === true ? "error" : "warning"),
            summary: "A case channel is not configured for its hierarchy."
        },
        DATA_CASE_BROWSER_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A case browser is not configured for framework execution."
        },
        JSON_CASE_CHANNEL_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A JSON case channel is not configured for the hierarchy."
        },
        JSON_CASE_BROWSER_INVALID: {
            enabled: true,
            severity: "warning",
            summary: "A JSON case browser is not configured for framework execution."
        },
        JSON_CONTEXT_INVALID: {
            enabled: true,
            severity: "error",
            summary: "The JSON hierarchy context is missing or malformed."
        },
        JSON_CONTEXT_MISMATCH: {
            enabled: true,
            severity: "error",
            summary: "The JSON hierarchy context differs from the selected hierarchy."
        },
        DATA_JSON_CHANNEL_MISMATCH: {
            enabled: true,
            severity: (details) => (details.allCasesMismatch === true ? "error" : "warning"),
            summary: "A channel JSON contains a case for a different channel."
        }
    }
} satisfies RuleDefinitionsByCategory);

export type ValidationRuleId = {
    [Category in DataValidationCategory]: keyof (typeof validationRuleCatalog)[Category];
}[DataValidationCategory] &
    string;
export type ValidationIssueDetails = Omit<DataValidationIssue, "code" | "category" | "severity"> &
    Readonly<Record<string, unknown>>;

function findValidationRule(ruleId: string):
    | {
          readonly category: DataValidationCategory;
          readonly definition: ValidationRuleDefinition;
      }
    | undefined {
    for (const [category, rules] of Object.entries(validationRuleCatalog) as [
        DataValidationCategory,
        Readonly<Record<string, ValidationRuleDefinition>>
    ][]) {
        if (Object.hasOwn(rules, ruleId)) {
            return { category, definition: rules[ruleId] };
        }
    }
    return undefined;
}

export function requireValidationRuleId(value: string): ValidationRuleId {
    if (!findValidationRule(value)) {
        throw new Error(`Unregistered Data Layer validation rule '${value}'.`);
    }
    return value as ValidationRuleId;
}

/** Build a diagnostic using registry-owned category and severity settings. */
export function createValidationIssue<TDetails extends ValidationIssueDetails>(
    ruleId: ValidationRuleId,
    details: TDetails,
    context: Readonly<Record<string, unknown>> = {}
): (DataValidationIssue & TDetails) | undefined {
    const registered = findValidationRule(ruleId);
    if (!registered) {
        throw new Error(`Unregistered Data Layer validation rule '${ruleId}'.`);
    }
    const { category, definition } = registered;
    if (!definition.enabled) return undefined;

    const severity =
        typeof definition.severity === "function"
            ? definition.severity(context)
            : definition.severity;
    return Object.freeze({
        ...details,
        code: ruleId,
        category,
        severity
    }) as DataValidationIssue & TDetails;
}

/** Record only registered, enabled validation rules. */
export function recordValidationIssue<TDetails extends ValidationIssueDetails>(
    issues: DataValidationIssue[],
    ruleId: ValidationRuleId,
    details: TDetails,
    context: Readonly<Record<string, unknown>> = {}
): DataValidationIssue | undefined {
    const issue = createValidationIssue(ruleId, details, context);
    if (issue) issues.push(issue);
    return issue;
}
