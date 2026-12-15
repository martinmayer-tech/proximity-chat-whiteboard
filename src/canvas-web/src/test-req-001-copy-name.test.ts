import { describe, expect, it } from "vitest";
import { offlineCopyName } from "./offline-copy.ts";

describe("req-001-copy-name: each account has its own offline copy", () => {
  it("AC-1: two accounts get two names", () => {
    const a = offlineCopyName("team", "a");
    const b = offlineCopyName("team", "b");
    expect(a).toBe("offline:a:team");
    expect(b).toBe("offline:b:team");
    expect(a).not.toBe(b);
    // With sign-in off, the copy keeps the board name (ADR-0006).
    expect(offlineCopyName("team")).toBe("team");
  });

  it("AC-2: a subject can't reach another name", () => {
    const colon = offlineCopyName("team", "a:b");
    expect(colon).toBe("offline:a%3Ab:team");
    // Subject "a" with board "b:team" must not share the name of subject "a:b" with board "team".
    expect(offlineCopyName("b:team", "a")).not.toBe(colon);
    expect(colon.startsWith("offline:a:")).toBe(false);
  });
});
