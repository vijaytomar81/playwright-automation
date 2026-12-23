import { randomInt } from "node:crypto";

/** Generate a reference-style claim number for test requests. */
export function generateClaimNumber(now = Date.now()): string {
    const first = randomInt(100, 1000);
    const second = randomInt(10, 100);
    const timestamp = now.toString().slice(-6);
    return `${first}-${second}-${timestamp}`;
}
