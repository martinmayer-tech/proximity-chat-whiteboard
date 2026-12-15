import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "./csp.ts";

function frameSources(policy: string): string[] {
  const directive = policy.split("; ").find((part) => part.startsWith("frame-src "));
  return directive ? directive.split(" ").slice(1) : [];
}

describe("req-001-frame-self: silent renewal can finish on the page's own origin", () => {
  it("AC-1: sign-in allows own frames", () => {
    const policy = contentSecurityPolicy({ syncUrl: "wss://sync.example.com", oidcAuthority: "https://id.example.com/realms/board" });
    expect(frameSources(policy)).toEqual(["'self'", "https://id.example.com"]);
  });

  it("AC-2: no sign-in, no frames", () => {
    expect(frameSources(contentSecurityPolicy({ syncUrl: "wss://sync.example.com" }))).toEqual(["'none'"]);
  });
});
