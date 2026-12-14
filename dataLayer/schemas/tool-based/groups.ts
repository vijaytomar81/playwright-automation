import type { FieldMapping, SchemaGroupReference } from "../../types/dataLayer.types";

/** PCW Tool payload fields shared by Home and Motor tool-based workbooks. */
export const pcwMessageSchema: FieldMapping = Object.freeze({
    format: "pcwMessage.format",
    payload: "pcwMessage.payload"
});

export const toolBasedPolicyGroup: readonly SchemaGroupReference[] = Object.freeze([
    "groups.pcwMessage"
]);
