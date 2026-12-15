import { expect, test } from "@playwright/test";

import {
    commonEvidenceFields,
    evidenceFields,
    homeEvidenceFields,
    metadataEvidenceFields,
    motorEvidenceFields
} from "@reporting/schema/evidence.schema";
import { summarySchema } from "@reporting/schema/summary.schema";
import { validateReportingConfiguration } from "@reporting/config/validate-reporting-config";

import type { ReportingConfigurationInput } from "@reporting/config/validate-reporting-config";

const configuration: ReportingConfigurationInput = {
    fields: evidenceFields,
    summary: summarySchema
};

test.describe("Reporting configuration", () => {
    test("accepts the evidence schema and Summary layout", () => {
        expect(() => validateReportingConfiguration(configuration)).not.toThrow();
    });

    test("combines field groups in schema order", () => {
        for (const group of [
            commonEvidenceFields,
            motorEvidenceFields,
            homeEvidenceFields,
            metadataEvidenceFields
        ]) {
            for (const entry of group) expect(evidenceFields).toContainEqual(entry);
        }
        expect(evidenceFields.map(({ order }) => order)).toEqual(
            [...new Set(evidenceFields.map(({ order }) => order))].sort((a, b) => a - b)
        );
        expect(metadataEvidenceFields.find(({ field }) => field === "screenshot")).toMatchObject({
            type: "hyperlink",
            linkText: "View Screenshot"
        });
    });

    test("rejects duplicate field names and labels ignoring case", () => {
        const first = evidenceFields[0];
        for (const duplicate of [
            { field: first.field.toUpperCase(), label: "Another Label" },
            { field: "anotherField", label: first.label.toUpperCase() }
        ]) {
            expect(() =>
                validateReportingConfiguration({
                    ...configuration,
                    fields: [...evidenceFields, duplicate]
                })
            ).toThrow(/reporting configuration/i);
        }
    });

    test("accepts an independently edited label", () => {
        const [first, ...remaining] = evidenceFields;
        const fields = [{ ...first, label: "Case Identifier" }, ...remaining];
        expect(() => validateReportingConfiguration({ ...configuration, fields })).not.toThrow();
    });

    test("rejects empty or malformed field names and labels", () => {
        for (const field of ["", " trailing ", "bad\nname"]) {
            expect(() =>
                validateReportingConfiguration({
                    ...configuration,
                    fields: [{ field, label: "Label" }]
                })
            ).toThrow(/reporting configuration/i);
        }
    });

    test("accepts reordered Summary sections and fields", () => {
        const summary = [...summarySchema].reverse().map(({ section, label, fields }) => ({
            section,
            label,
            fields: [...fields].reverse()
        }));
        expect(() => validateReportingConfiguration({ ...configuration, summary })).not.toThrow();
        expect(summary[0].section).toBe("reportPaths");
    });

    test("rejects duplicate Summary sections, fields and labels", () => {
        const [first, second, ...remaining] = summarySchema;
        for (const summary of [
            [first, first],
            [{ ...first, fields: [first.fields[0], ...first.fields] }],
            [first, { ...second, label: first.label.toUpperCase() }, ...remaining],
            [first, { ...second, fields: [{ field: first.fields[0].field, label: "Other" }] }],
            [
                {
                    ...first,
                    fields: [
                        { field: "anotherField", label: first.fields[0].label },
                        ...first.fields
                    ]
                }
            ]
        ]) {
            expect(() => validateReportingConfiguration({ ...configuration, summary })).toThrow(
                /reporting configuration/i
            );
        }
    });
});
