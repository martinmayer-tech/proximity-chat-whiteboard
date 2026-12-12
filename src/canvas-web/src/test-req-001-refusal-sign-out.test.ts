import { WebSocketStatus } from "@hocuspocus/provider";
import { describe, expect, it } from "vitest";
import { connectionNotice, createRefusal, signsOut } from "./notices.ts";

describe("req-001-refusal-sign-out: only a sign-in refusal signs the person out", () => {
  it("AC-1: a sign-in refusal signs the person out", () => {
    expect(signsOut("unauthorised")).toBe(true);
  });

  it("AC-2: other refusals keep the sign-in", () => {
    for (const reason of ["origin-not-allowed", "invalid-board-name", "something-new", ""]) {
      expect(signsOut(reason)).toBe(false);
      const refusal = createRefusal();
      refusal.onAuthenticationFailed({ reason });
      expect(connectionNotice(WebSocketStatus.Disconnected, refusal.reason(), "http://x")?.kind).toBe("refused");
    }
  });
});
