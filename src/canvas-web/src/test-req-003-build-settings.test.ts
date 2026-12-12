import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clientIdFrom, syncUrlFrom } from "./settings.ts";

describe("req-003-build-settings: blank build values give their defaults", () => {
  it("AC-1: blank build values give the defaults", () => {
    expect(syncUrlFrom("", "board.example")).toBe("ws://board.example:1234");
    expect(syncUrlFrom(undefined, "board.example")).toBe("ws://board.example:1234");
    expect(syncUrlFrom("wss://sync.example", "board.example")).toBe("wss://sync.example");
    expect(clientIdFrom("")).toBe("canvas-web");
    expect(clientIdFrom("board-app")).toBe("board-app");
  });

  it("AC-2: the image takes a sync URL", () => {
    const dockerfile = readFileSync(new URL("../Dockerfile", import.meta.url), "utf8");
    expect(dockerfile).toMatch(/^ARG VITE_SYNC_URL=/m);
    expect(dockerfile).toMatch(/^ENV .*VITE_SYNC_URL=\$VITE_SYNC_URL/m);
  });
});
