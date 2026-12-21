import { reportingConfig } from "@config/execution/reporting.config";

import type { DurationFormat } from "@reporting/config/reporting-options";

/** Format elapsed milliseconds. The largest displayed unit includes elapsed time beyond 59. */
export function formatDuration(
    milliseconds: number,
    format: DurationFormat = reportingConfig.duration.format
): string {
    const elapsed = Math.max(0, Math.round(milliseconds));
    const pad = (value: number, width = 2): string => String(value).padStart(width, "0");
    const hasHours = format.includes("hh");
    const hasMinutes = format.includes("mm");
    const tokens: Record<string, string> = {
        hh: pad(Math.floor(elapsed / 3600000)),
        mm: pad(hasHours ? Math.floor(elapsed / 60000) % 60 : Math.floor(elapsed / 60000)),
        ss: pad(
            hasHours || hasMinutes ? Math.floor(elapsed / 1000) % 60 : Math.floor(elapsed / 1000)
        ),
        SSS: pad(elapsed % 1000, 3)
    };
    return format.replace(/hh|mm|ss|SSS/g, (token) => tokens[token]);
}
