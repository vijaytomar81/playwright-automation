import {
    validateExecutionBrowser
} from "./browser-resolution";

export default function globalSetup(): void {
    console.log("GLOBAL VALIDATION: START");

    const browser = validateExecutionBrowser();

    console.log(
        "GLOBAL VALIDATION: PASS",
        browser
    );
}
