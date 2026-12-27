import { google } from "googleapis";

import type { gmail_v1 } from "googleapis";

export interface GmailOAuthCredentials {
    readonly clientId: string;
    readonly clientSecret: string;
    readonly refreshToken: string;
}

function requiredValue(value: string | undefined, variableName: string): string {
    const normalized = value?.trim();
    if (!normalized) {
        throw new Error(`Missing Gmail OAuth configuration: ${variableName}.`);
    }
    return normalized;
}

/** Create a read-only Gmail API client from one mailbox's OAuth credentials. */
export function createGmailClient(credentials: GmailOAuthCredentials): gmail_v1.Gmail {
    const oauthClient = new google.auth.OAuth2(credentials.clientId, credentials.clientSecret);
    oauthClient.setCredentials({ refresh_token: credentials.refreshToken });

    return google.gmail({ version: "v1", auth: oauthClient });
}

/** Resolve shared client values and a mailbox-specific refresh token from the environment. */
export function createGmailClientFromEnvironment(
    refreshTokenVariable: string,
    environment: NodeJS.ProcessEnv = process.env
): gmail_v1.Gmail {
    return createGmailClient({
        clientId: requiredValue(environment.GMAIL_OAUTH_CLIENT_ID, "GMAIL_OAUTH_CLIENT_ID"),
        clientSecret: requiredValue(
            environment.GMAIL_OAUTH_CLIENT_SECRET,
            "GMAIL_OAUTH_CLIENT_SECRET"
        ),
        refreshToken: requiredValue(environment[refreshTokenVariable], refreshTokenVariable)
    });
}
