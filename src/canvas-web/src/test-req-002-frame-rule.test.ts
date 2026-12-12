import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("req-002-csp-board: nginx refuses framing", () => {
  it("AC-3: sends frame-ancestors 'none' on every response", () => {
    const config = readFileSync(new URL("../nginx.conf", import.meta.url), "utf8");
    // The header sits at server level with `always`, so error responses carry it too.
    const server = config.slice(0, config.indexOf("location"));
    expect(server).toMatch(/add_header\s+Content-Security-Policy\s+"frame-ancestors 'none'"\s+always;/);
  });
});
