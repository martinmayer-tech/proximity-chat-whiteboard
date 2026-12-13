import { WebSocketStatus } from "@hocuspocus/provider";
import { describe, expect, it } from "vitest";
import { connectionNotice, signsOut } from "./notices.ts";

describe("req-003-outage-sentence: the page names an auth outage", () => {
  it("AC-1: the banner says the server can't check sign-ins right now", () => {
    const notice = connectionNotice(WebSocketStatus.Disconnected, "auth-unavailable", "http://localhost:5173");
    expect(notice).toEqual({
      kind: "refused",
      text: "The sync server can't check sign-ins right now. Reload the page to try again. Changes stay on this device only.",
    });
  });

  it("AC-2: the sign-in stays", () => {
    expect(signsOut("auth-unavailable")).toBe(false);
    expect(signsOut("unauthorised")).toBe(true);
  });
});
