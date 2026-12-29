import type { gmail_v1 } from "googleapis";

function decodeBase64Url(value: string): string {
    return Buffer.from(value, "base64url").toString("utf8");
}

function decodeHtmlEntities(value: string): string {
    return value
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&#(\d+);/g, (_match, decimal: string) => String.fromCodePoint(Number(decimal)))
        .replace(/&#x([\da-f]+);/gi, (_match, hex: string) =>
            String.fromCodePoint(Number.parseInt(hex, 16))
        );
}

function collectTextParts(part: gmail_v1.Schema$MessagePart, output: string[]): void {
    const data = part.body?.data;
    if (data && part.mimeType === "text/plain") output.push(decodeBase64Url(data));
    if (data && part.mimeType === "text/html") {
        output.push(
            decodeHtmlEntities(
                decodeBase64Url(data)
                    .replace(/<\/(p|div|li|tr|h[1-6])\s*>/gi, " ")
                    .replace(/<br\s*\/?\s*>/gi, " ")
                    .replace(/<[^>]*>/g, " ")
            )
        );
    }
    for (const child of part.parts ?? []) collectTextParts(child, output);
}

/** Extract readable plain-text and HTML body content from Gmail MIME parts. */
export function extractGmailBody(message: gmail_v1.Schema$Message): string {
    const parts: string[] = [];
    if (message.payload) collectTextParts(message.payload, parts);
    return parts.join("\n");
}
