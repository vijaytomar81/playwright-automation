import { existsSync } from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

/** Load the selected environment's local secrets without overriding injected process values. */
export function loadEnvironmentSecrets(
    projectRoot: string,
    environment: string
): void {
    const secretsPath = path.join(
        projectRoot,
        "configLayer",
        "environment",
        "secrets",
        `.env.${environment.toLowerCase()}`
    );

    if (!existsSync(secretsPath)) return;

    const result = dotenv.config({ path: secretsPath, override: false, quiet: true });
    if (result.error) {
        throw result.error;
    }
}
