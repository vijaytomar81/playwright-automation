import { expect, test } from "@playwright/test";

import { formatConsoleDiagnostic } from "@framework/execution/errors/console-diagnostics";

test.describe("shared console diagnostics", () => {
    test("formats each severity with its matching terminal color", () => {
        expect(formatConsoleDiagnostic("Passed", "success", { enabled: true })).toBe(
            "\u001b[38;2;34;197;94mPassed\u001b[0m"
        );
        expect(formatConsoleDiagnostic("Warning", "warning", { enabled: true })).toBe(
            "\u001b[38;2;234;179;8mWarning\u001b[0m"
        );
        expect(formatConsoleDiagnostic("Error", "error", { enabled: true })).toBe(
            "\u001b[38;2;239;68;68mError\u001b[0m"
        );
    });

    test("leaves output plain when color is disabled", () => {
        expect(formatConsoleDiagnostic("Warning", "warning", { enabled: false })).toBe("Warning");
    });
});
