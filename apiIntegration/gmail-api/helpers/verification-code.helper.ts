import type { GmailEmailCriteria, GmailPollingOptions } from "../core/gmail.types";
import { GmailMessageReader } from "../core/gmail-message-reader";

export class GmailVerificationCodeNotFoundError extends Error {
    constructor(timeoutMs: number) {
        super(`No six-digit Gmail verification code was found within ${timeoutMs} ms.`);
        this.name = "GmailVerificationCodeNotFoundError";
    }
}

/** Poll matching messages and return the first six-digit code found in a message body. */
export async function waitForVerificationCode(
    reader: GmailMessageReader,
    criteria: GmailEmailCriteria,
    options: GmailPollingOptions
): Promise<string> {
    if (options.timeoutMs <= 0 || options.pollIntervalMs <= 0) {
        throw new Error("Gmail polling timeout and interval must be greater than zero.");
    }

    const startedAt = Date.now();
    const searchDate = new Date(startedAt);

    while (Date.now() - startedAt < options.timeoutMs) {
        const matches = await reader.findMatchingMessages(criteria, searchDate);
        for (const message of matches) {
            const code = /\b\d{6}\b/.exec(await reader.getMessageBody(message.id))?.[0];
            if (code) return code;
        }

        const remainingMs = options.timeoutMs - (Date.now() - startedAt);
        if (remainingMs > 0) {
            await new Promise((resolve) =>
                setTimeout(resolve, Math.min(options.pollIntervalMs, remainingMs))
            );
        }
    }

    throw new GmailVerificationCodeNotFoundError(options.timeoutMs);
}
