import type { EmailTemplateColors } from "@config/execution/execution.types";

/** Edit these colors to change the generated HTML email appearance. */
export const emailStyles: EmailTemplateColors = Object.freeze({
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
});
