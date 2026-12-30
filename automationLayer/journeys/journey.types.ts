import type { Page } from "@playwright/test";

/** Inputs supplied by a consuming native Playwright test to a business journey. */
export interface JourneyInput<TData, TEvidence extends object> {
    /** Native Playwright page owned by the consuming test. */
    readonly page: Page;
    /** Base route resolved by the configured endpoint fixture. */
    readonly endpoint: string;
    /** Prepared case data selected by the consuming test. */
    readonly data: TData;
    /** Mutable evidence object updated as the journey captures UI values. */
    readonly uiEvidence: TEvidence;
}

/** Signature shared by journey entry points. */
export type JourneyRunner<TData, TEvidence extends object> = (
    input: JourneyInput<TData, TEvidence>
) => Promise<void>;
