export type ScenarioListLimit = number | "all";

export interface EmailTemplateColors {
    readonly brand: string;
    readonly headerText: string;
    readonly pageBackground: string;
    readonly surface: string;
    readonly text: string;
    readonly mutedText: string;
    readonly border: string;
    readonly link: string;
    readonly passed: string;
    readonly failed: string;
    readonly flaky: string;
    readonly skipped: string;
}

export interface EmailTemplateConfiguration {
    readonly failedScenarioLimit: ScenarioListLimit;
    readonly flakyScenarioLimit: ScenarioListLimit;
    readonly colors: EmailTemplateColors;
}

/** Defaults can be customized without editing the Markdown email template. */
export const emailTemplateConfig: EmailTemplateConfiguration = Object.freeze({
    failedScenarioLimit: 10,
    flakyScenarioLimit: 10,
    colors: Object.freeze({
        brand: "#B64A00",
        headerText: "#FFFFFF",
        pageBackground: "#F3F4F6",
        surface: "#FFFFFF",
        text: "#20242D",
        mutedText: "#5B6472",
        border: "#D9DEE7",
        link: "#1457A6",
        passed: "#237A3B",
        failed: "#B42318",
        flaky: "#B54708",
        skipped: "#667085"
    })
});

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export function validateEmailTemplateConfiguration(config: EmailTemplateConfiguration): void {
    for (const [name, limit] of Object.entries({
        failedScenarioLimit: config.failedScenarioLimit,
        flakyScenarioLimit: config.flakyScenarioLimit
    })) {
        if (limit !== "all" && (!Number.isSafeInteger(limit) || limit < 1)) {
            throw new Error(`${name} must be a positive whole number or "all".`);
        }
    }
    for (const [name, color] of Object.entries(config.colors)) {
        if (!HEX_COLOR.test(color))
            throw new Error(`Email color ${name} must be a six-digit hex value.`);
    }
}
