import type { APIResponse } from "@playwright/test";

import { redactSecretsInValue } from "./secret-redactor";

export interface ProcessedApiResponse {
    readonly status: number;
    readonly statusText: string;
    readonly ok: boolean;
    readonly body: unknown;
}

export interface ProcessApiResponseOptions {
    readonly label?: string;
    readonly print?: boolean;
}

/** Read an API response once and optionally print a secret-redacted body. */
export async function processApiResponse(
    response: APIResponse,
    options: ProcessApiResponseOptions = {}
): Promise<ProcessedApiResponse> {
    const rawBody = await response.text();
    let body: unknown = rawBody;

    if (rawBody) {
        try {
            body = JSON.parse(rawBody) as unknown;
        } catch {
            body = rawBody;
        }
    }

    const result = Object.freeze({
        status: response.status(),
        statusText: response.statusText(),
        ok: response.ok(),
        body
    });

    if (options.print) {
        const label = options.label?.trim() || "API response";
        const safeBody = redactSecretsInValue(body);
        console.log(`${label} (${result.status} ${result.statusText}):`);
        console.log(
            typeof safeBody === "string" ? safeBody : JSON.stringify(safeBody, null, 2)
        );
    }

    return result;
}
