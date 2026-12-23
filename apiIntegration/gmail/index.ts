export { createGmailClient, createGmailClientFromEnvironment } from "./core/gmail-auth";
export { GmailMessageReader } from "./core/gmail-message-reader";
export { GmailMessageNotFoundError } from "./core/gmail.types";
export {
    GmailVerificationCodeNotFoundError,
    waitForVerificationCode
} from "./helpers/verification-code.helper";

export type { GmailOAuthCredentials } from "./core/gmail-auth";
export type { GmailEmailCriteria, GmailEmailMatch, GmailPollingOptions } from "./core/gmail.types";
