import { expect, test } from "@playwright/test";

import {
    findCanonicalValue,
    resolveParameterInput
} from "@framework/execution/parameters/parameter-utils";

test.describe("Shared parameter utilities", () => {
    test("preserves parameter precedence and source", () => {
        expect(resolveParameterInput("A", "B", "C")).toEqual({
            value: "A",
            source: "explicit"
        });
        expect(resolveParameterInput(undefined, "B", "C")).toEqual({
            value: "B",
            source: "environment"
        });
        expect(resolveParameterInput(undefined, undefined, "C")).toEqual({
            value: "C",
            source: "default"
        });
    });

    test("preserves supplied empty and whitespace values", () => {
        expect(resolveParameterInput("", "B", "C")?.value).toBe("");
        expect(resolveParameterInput(undefined, " ", "C")?.value).toBe(" ");
    });

    test("returns undefined when all inputs are omitted", () => {
        expect(resolveParameterInput()).toBeUndefined();
    });

    test("protects resolved input from mutation", () => {
        expect(Object.isFrozen(resolveParameterInput("A"))).toBe(true);
    });

    test("preserves canonical configured spelling", () => {
        expect(findCanonicalValue("  gOcO  ", ["DJ", "GoCo"])).toBe("GoCo");
    });

    test("rejects unmatched and multiple values", () => {
        const candidates = ["DJ", "GoCo"];
        expect(findCanonicalValue("unknown", candidates)).toBeUndefined();
        expect(findCanonicalValue("DJ,GoCo", candidates)).toBeUndefined();
        expect(findCanonicalValue("", candidates)).toBeUndefined();
    });
});
