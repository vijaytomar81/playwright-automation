import { expect, test } from "@playwright/test";

import {
    createValidationIssue,
    requireValidationRuleId,
    validationRuleCatalog
} from "@data/validation/validation-rules";
import { validateExcelExecutionMetadata } from "@data/validation/case-value-validation";

test.describe("Data validation rule registry", () => {
    test("defines an enable flag and registry-owned severity for every rule", () => {
        for (const [category, rules] of Object.entries(validationRuleCatalog)) {
            expect(category).toMatch(
                /^(workbook-structure|schema-matching|case-values|json-structure|hierarchy-compatibility)$/
            );
            for (const [ruleId, definition] of Object.entries(rules)) {
                expect(typeof definition.enabled, ruleId).toBe("boolean");
                expect(
                    typeof definition.severity === "function" ||
                        definition.severity === "warning" ||
                        definition.severity === "error",
                    ruleId
                ).toBe(true);
                expect(definition.summary, ruleId).not.toBe("");
            }
        }
    });

    test("creates diagnostics with category and severity from the registry", () => {
        const warning = createValidationIssue("DATA_EXECUTION_FLAG_INVALID", {
            message: "Invalid flag.",
            caseId: "MOT001",
            excludesCase: true
        });
        const error = createValidationIssue("JSON_CONTEXT_MISMATCH", {
            message: "Context mismatch."
        });

        expect(warning).toMatchObject({
            category: "case-values",
            severity: "warning",
            code: "DATA_EXECUTION_FLAG_INVALID"
        });
        expect(error).toMatchObject({
            category: "hierarchy-compatibility",
            severity: "error",
            code: "JSON_CONTEXT_MISMATCH"
        });
    });

    test("treats a channel with no eligible cases as a warning", () => {
        expect(validationRuleCatalog["case-values"].DATA_CHANNEL_NO_VALID_CASES.severity).toBe(
            "warning"
        );
        expect(validationRuleCatalog["case-values"].DATA_TOOL_PAYLOAD_EMPTY).toMatchObject({
            enabled: true,
            severity: "warning"
        });
        expect(validationRuleCatalog["case-values"].DATA_TOOL_NO_PAYLOAD_CASES).toMatchObject({
            enabled: true,
            severity: "error"
        });
    });

    test("fails closed when a rule ID is absent from the registry", () => {
        expect(() => requireValidationRuleId("DATA_UNREGISTERED_RULE")).toThrow(
            "Unregistered Data Layer validation rule"
        );
    });

    test("does not run a disabled registry rule", () => {
        const definition = validationRuleCatalog["case-values"]
            .DATA_EXECUTION_FLAG_INVALID as unknown as {
            enabled: boolean;
        };
        const originalEnabled = definition.enabled;
        try {
            definition.enabled = false;
            const result = validateExcelExecutionMetadata("invalid", "1", {
                caseId: "MOT001"
            });
            expect(result.issues).toEqual([]);
            expect(result.value).toEqual({ executionFlag: true, executionCount: 1 });
        } finally {
            definition.enabled = originalEnabled;
        }
    });
});
