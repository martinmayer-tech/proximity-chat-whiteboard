import { ChatError } from "proximity-client";
import { TokenApiError } from "./agent-tokens.ts";

/** What the voice bar says about voice. An error shows as an alert. */
export interface VoiceNotice {
  text: string;
  error: boolean;
}

export const NEEDS_SIGN_IN: VoiceNotice = { text: "Voice needs sign-in", error: false };
export const NO_SERVICE: VoiceNotice = { text: "This server has no voice service", error: false };

const failure = (text: string): VoiceNotice => ({ text, error: true });
const LOST_ACCESS = failure("You no longer have voice on this board");
const UNKNOWN_PAGE = failure("The voice service does not know this page");
const REFUSED_SIGN_IN = failure("The voice service refused your sign-in");
export const CALL_ENDED = failure("The server ended your voice");
export const OUT_OF_REACH = failure("Voice is out of reach right now");

/** Fixed sentences per code. The page never shows text from a server. */
const NOTICES: Record<string, VoiceNotice> = {
  removed: LOST_ACCESS,
  "not-a-member": LOST_ACCESS,
  "origin-not-allowed": UNKNOWN_PAGE,
  "unknown-app": UNKNOWN_PAGE,
  "contract-mismatch": failure("The voice service has changed. Reload the page."),
  "invalid-url": failure("The address of the voice service is wrong"),
  "space-tickets-off": NO_SERVICE,
  "no-voice": NO_SERVICE,
  unauthorised: REFUSED_SIGN_IN,
  "ticket-refused": REFUSED_SIGN_IN,
  "space-full": failure("Too many people are on this board for voice"),
  "too-many-connections": failure("You have too many boards open for voice. Close a tab."),
  "voice-full": failure("Voice is full right now"),
  "audio-unavailable": failure("Voice has no audio right now"),
  "microphone-blocked": failure("Microphone blocked"),
  "microphone-missing": failure("No free microphone"),
  "microphone-lost": failure("The microphone went away"),
  "voice-removed": CALL_ENDED,
};

/** No later try can pass these, so the page stops asking (ADR-0103). */
const FINAL = new Set(["removed", "not-a-member", "origin-not-allowed", "unknown-app", "contract-mismatch", "space-tickets-off", "invalid-url", "invalid-space"]);

/** The code of a failure. A failed ticket carries the reason that sync-server gave. */
export function failureCode(error: unknown): string {
  if (!(error instanceof ChatError)) return "";
  return error.code === "ticket-failed" && error.cause instanceof TokenApiError ? error.cause.code : error.code;
}

export const noticeFor = (code: string): VoiceNotice | undefined => NOTICES[code];
export const isFinal = (code: string): boolean => FINAL.has(code);
