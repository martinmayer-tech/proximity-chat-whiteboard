import type { RefusedCode } from "proximity-model";

export type ChatErrorCode =
  | RefusedCode
  /** The app passed a value that the service would refuse. */
  | "invalid-url"
  | "invalid-space"
  | "invalid-position"
  /** The app's own `accessToken()` or `ticket()` failed. */
  | "token-failed"
  | "ticket-failed"
  /** The service ended the visit. */
  | "bad-frame"
  /** The service speaks another major version of the contract. */
  | "contract-mismatch"
  | "unauthorised"
  | "ticket-refused"
  | "origin-not-allowed"
  | "unknown-app"
  | "removed"
  | "space-full"
  | "too-many-connections"
  /** The connection. */
  | "unreachable"
  | "not-connected"
  | "connection-lost"
  | "no-reply"
  | "aborted"
  /** Voice. */
  | "microphone-blocked"
  | "microphone-missing"
  | "microphone-lost"
  | "voice-cancelled"
  | "voice-removed";

/** Every failure of the SDK. The `code` is stable, and `cause` holds the original error if there is one. */
export class ChatError extends Error {
  readonly code: ChatErrorCode;
  constructor(code: ChatErrorCode, cause?: unknown) {
    super(code, cause === undefined ? undefined : { cause });
    this.name = "ChatError";
    this.code = code;
  }
}
