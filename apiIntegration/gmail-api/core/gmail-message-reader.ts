import type { gmail_v1 } from "googleapis";

import { extractGmailBody } from "./gmail-message-parser";
import { GmailMessageNotFoundError } from "./gmail.types";

import type { GmailEmailCriteria, GmailEmailMatch, GmailPollingOptions } from "./gmail.types";

interface UtcDateWindow {
    readonly startMs: number;
    readonly endMs: number;
    readonly date: string;
}

function utcDateWindow(now: Date): UtcDateWindow {
    const date = now.toISOString().slice(0, 10);
    const startMs = Date.parse(`${date}T00:00:00.000Z`);
    return { startMs, endMs: startMs + 86_400_000, date };
}

function headerValue(message: gmail_v1.Schema$Message, name: string): string {
    return (
        message.payload?.headers?.find(
            (header) => header.name?.toLowerCase() === name.toLowerCase()
        )?.value ?? ""
    );
}

function hasRecipientAddress(header: string, address: string): boolean {
    const addresses = header.match(/[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+/gi) ?? [];
    return addresses.some((candidate) => candidate.toLowerCase() === address.toLowerCase());
}

function validateCriteria(criteria: GmailEmailCriteria): void {
    if (!criteria.toEmail.trim()) throw new Error("Gmail recipient address must not be empty.");
    if (
        criteria.subjectPatterns.length === 0 ||
        criteria.subjectPatterns.some((pattern) => !pattern.trim())
    ) {
        throw new Error("At least one non-empty Gmail subject pattern is required.");
    }
    if (criteria.receivedAfter && Number.isNaN(criteria.receivedAfter.getTime())) {
        throw new Error("Gmail receivedAfter must be a valid date.");
    }
}

function searchQuery(criteria: GmailEmailCriteria, window: UtcDateWindow): string {
    const lowerBound = Math.max(
        window.startMs,
        criteria.receivedAfter?.getTime() ?? window.startMs
    );
    return `to:${criteria.toEmail} after:${Math.floor(lowerBound / 1000) - 1} before:${Math.floor(window.endMs / 1000)}`;
}

async function listCandidateIds(
    gmail: gmail_v1.Gmail,
    query: string
): Promise<gmail_v1.Schema$Message[]> {
    const candidates: gmail_v1.Schema$Message[] = [];
    let pageToken: string | undefined;

    do {
        const response = await gmail.users.messages.list({
            userId: "me",
            q: query,
            maxResults: 500,
            pageToken
        });
        candidates.push(...(response.data.messages ?? []));
        pageToken = response.data.nextPageToken ?? undefined;
    } while (pageToken);

    return candidates;
}

function subjectMatches(subject: string, patterns: readonly string[]): string[] {
    const normalizedSubject = subject.toLowerCase();
    return patterns
        .map((pattern) => pattern.trim())
        .filter((pattern) => normalizedSubject.includes(pattern.toLowerCase()));
}

function isWithinWindow(
    message: gmail_v1.Schema$Message,
    criteria: GmailEmailCriteria,
    window: UtcDateWindow
): boolean {
    const receivedAtMs = Number(message.internalDate);
    const lowerBound = Math.max(
        window.startMs,
        criteria.receivedAfter?.getTime() ?? window.startMs
    );
    return (
        Number.isFinite(receivedAtMs) && receivedAtMs >= lowerBound && receivedAtMs < window.endMs
    );
}

/** Read metadata and optionally the body for messages matching the supplied email criteria. */
export class GmailMessageReader {
    constructor(private readonly gmail: gmail_v1.Gmail) {}

    async getMessageBody(messageId: string): Promise<string> {
        const fullMessage = await this.gmail.users.messages.get({
            userId: "me",
            id: messageId,
            format: "full"
        });
        return extractGmailBody(fullMessage.data);
    }

    async findMatchingMessages(
        criteria: GmailEmailCriteria,
        now = new Date()
    ): Promise<GmailEmailMatch[]> {
        validateCriteria(criteria);
        const window = utcDateWindow(now);
        const candidates = await listCandidateIds(this.gmail, searchQuery(criteria, window));
        const matches: GmailEmailMatch[] = [];

        for (const candidate of candidates) {
            if (!candidate.id) continue;
            const metadata = await this.gmail.users.messages.get({
                userId: "me",
                id: candidate.id,
                format: "metadata",
                metadataHeaders: ["To", "From", "Subject"]
            });
            const message = metadata.data;
            if (!isWithinWindow(message, criteria, window)) continue;

            const to = headerValue(message, "To");
            if (!hasRecipientAddress(to, criteria.toEmail)) continue;
            const subject = headerValue(message, "Subject");
            const matchedSubjectPatterns = subjectMatches(subject, criteria.subjectPatterns);
            if (matchedSubjectPatterns.length === 0) continue;

            let bodyMatched: boolean | undefined;
            if (criteria.bodyMustContain !== undefined) {
                bodyMatched = (await this.getMessageBody(candidate.id))
                    .toLowerCase()
                    .includes(criteria.bodyMustContain.toLowerCase());
                if (!bodyMatched) continue;
            }

            matches.push({
                id: candidate.id,
                threadId: message.threadId ?? undefined,
                to,
                from: headerValue(message, "From") || undefined,
                subject,
                matchedSubjectPatterns,
                receivedAt: new Date(Number(message.internalDate)),
                bodyMatched
            });
        }

        return matches.sort(
            (left, right) => right.receivedAt.getTime() - left.receivedAt.getTime()
        );
    }

    /** Poll until one or more matching messages arrive, returning all matches from that poll. */
    async waitForMatchingMessages(
        criteria: GmailEmailCriteria,
        options: GmailPollingOptions
    ): Promise<GmailEmailMatch[]> {
        if (options.timeoutMs <= 0 || options.pollIntervalMs <= 0) {
            throw new Error("Gmail polling timeout and interval must be greater than zero.");
        }

        const startedAt = Date.now();
        const now = new Date(startedAt);
        const window = utcDateWindow(now);

        do {
            const matches = await this.findMatchingMessages(criteria, now);
            if (matches.length > 0) return matches;
            const elapsed = Date.now() - startedAt;
            if (elapsed < options.timeoutMs) {
                await new Promise((resolve) =>
                    setTimeout(
                        resolve,
                        Math.min(options.pollIntervalMs, options.timeoutMs - elapsed)
                    )
                );
            }
        } while (Date.now() - startedAt < options.timeoutMs);

        throw new GmailMessageNotFoundError(criteria.toEmail, window.date, options.timeoutMs);
    }
}
