/** Format claim update times as UTC ISO 8601; change this centrally if the API requires an offset. */
export function formatClaimUpdateTime(date: Date = new Date()): string {
    return date.toISOString();
}

export interface ClaimDateTimeOverrides {
    readonly lossDate?: string;
    readonly reportedDate?: string;
    readonly updateTime?: string;
}

export interface ClaimDateTimeValues {
    readonly lossDate: string;
    readonly reportedDate: string;
    readonly updateTime: string;
}

/** Use the supplied update timestamp, or current UTC time when it is omitted or blank. */
export function resolveClaimUpdateTime(value?: string, now: Date = new Date()): string {
    return value?.trim() ? value : formatClaimUpdateTime(now);
}

/** Use one current UTC timestamp for omitted create-claim dates; provided values take precedence. */
export function resolveClaimDateTimes(
    overrides: ClaimDateTimeOverrides,
    now: Date = new Date()
): ClaimDateTimeValues {
    return {
        lossDate: resolveClaimUpdateTime(overrides.lossDate, now),
        reportedDate: resolveClaimUpdateTime(overrides.reportedDate, now),
        updateTime: resolveClaimUpdateTime(overrides.updateTime, now)
    };
}

/** Format a claim update time with an explicit UTC offset in minutes (for example, 60 for +01:00). */
export function formatClaimUpdateTimeWithOffset(
    offsetMinutes: number,
    date: Date = new Date()
): string {
    if (!Number.isInteger(offsetMinutes) || Math.abs(offsetMinutes) > 14 * 60) {
        throw new Error(
            "Claim update time offset must be an integer between -840 and 840 minutes."
        );
    }

    const shiftedDate = new Date(date.getTime() + offsetMinutes * 60_000);
    const timestamp = shiftedDate.toISOString().slice(0, -1);
    const sign = offsetMinutes < 0 ? "-" : "+";
    const absoluteOffset = Math.abs(offsetMinutes);
    const hours = String(Math.floor(absoluteOffset / 60)).padStart(2, "0");
    const minutes = String(absoluteOffset % 60).padStart(2, "0");

    return `${timestamp}${sign}${hours}:${minutes}`;
}

/** Format a claim update time using the local machine's timezone and offset for that date. */
export function formatClaimUpdateTimeLocal(date: Date = new Date()): string {
    if (Number.isNaN(date.getTime())) {
        throw new Error("Cannot format an invalid claim update time.");
    }

    const pad = (value: number, width = 2): string => String(value).padStart(width, "0");
    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes < 0 ? "-" : "+";
    const absoluteOffset = Math.abs(offsetMinutes);

    return [
        `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
        `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`,
        `${sign}${pad(Math.floor(absoluteOffset / 60))}:${pad(absoluteOffset % 60)}`
    ].join("");
}
