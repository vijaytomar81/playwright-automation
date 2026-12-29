export interface GmailEmailCriteria {
    /** Exact recipient address, including any Gmail plus-address suffix. */
    readonly toEmail: string;
    /** One or more case-insensitive subject substrings; any one may match. */
    readonly subjectPatterns: readonly string[];
    /** When supplied, the message body must contain this value. */
    readonly bodyMustContain?: string;
    /** Optional lower bound to exclude older messages from the same UTC date. */
    readonly receivedAfter?: Date;
}

export interface GmailPollingOptions {
    readonly timeoutMs: number;
    readonly pollIntervalMs: number;
}

export interface GmailEmailMatch {
    readonly id: string;
    readonly threadId?: string;
    readonly to: string;
    readonly from?: string;
    readonly subject: string;
    readonly matchedSubjectPatterns: readonly string[];
    readonly receivedAt: Date;
    readonly bodyMatched?: boolean;
}

export class GmailMessageNotFoundError extends Error {
    readonly code = "GMAIL_MESSAGE_NOT_FOUND";

    constructor(toEmail: string, utcDate: string, timeoutMs: number) {
        super(
            `No Gmail message matched the configured filters for ${toEmail} on ${utcDate} UTC within ${timeoutMs} ms.`
        );
        this.name = "GmailMessageNotFoundError";
    }
}
