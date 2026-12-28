import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "./csp.ts";
import { proximityUrlFrom } from "./settings.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const connect = (input: Parameters<typeof contentSecurityPolicy>[0]) =>
  contentSecurityPolicy({ syncUrl: "wss://sync.test", ...input }).match(/connect-src ([^;]+)/)?.[1]?.split(" ");
const without = ["'self'", "wss://sync.test", "https://sync.test"];

describe("req-002-voice-build: the build names the voice addresses", () => {
  it("AC-3: a blank address means no voice", () => {
    expect(["", "  ", undefined].map((value) => proximityUrlFrom(value))).toEqual([undefined, undefined, undefined]);
    expect(proximityUrlFrom(" https://chat.test ")).toBe("https://chat.test");
  });

  it("AC-1: the policy allows the socket of the service, and both kinds of request to the media server", () => {
    expect(connect({ proximityUrl: "https://chat.test/base", livekitUrl: "wss://media.test:7880" })).toEqual([
      ...without,
      "wss://chat.test",
      "wss://media.test:7880",
      "https://media.test:7880",
    ]);
    expect(connect({ proximityUrl: "http://localhost:1300", livekitUrl: "ws://localhost:7880" })).toEqual([
      ...without,
      "ws://localhost:1300",
      "ws://localhost:7880",
      "http://localhost:7880",
    ]);
  });

  it("AC-3: without the addresses, the policy allows no voice host", () => {
    expect(connect({})).toEqual(without);
  });

  it("AC-1: the image takes both addresses or neither, and copies the SDK", () => {
    const dockerfile = read("../Dockerfile");
    for (const name of ["VITE_PROXIMITY_URL", "VITE_LIVEKIT_URL"]) {
      expect(dockerfile).toMatch(new RegExp(`^ARG ${name}=""$`, "m"));
      expect(dockerfile).toMatch(new RegExp(`^ENV .*${name}=\\$${name}`, "m"));
    }
    const [, script] = dockerfile.match(/^RUN (.*set both VITE_PROXIMITY_URL.*)$/m) ?? [];
    const status = (proximity: string, media: string) =>
      spawnSync("sh", ["-c", script ?? "exit 9"], { env: { ...process.env, VITE_PROXIMITY_URL: proximity, VITE_LIVEKIT_URL: media } }).status;
    expect([status("", ""), status("http://a", "ws://b"), status("http://a", ""), status("", "ws://b")]).toEqual([0, 0, 1, 1]);
    expect(dockerfile).toContain("COPY src/proximity-client/package.json src/proximity-client/");
    expect(dockerfile).toContain("COPY src/proximity-client src/proximity-client");
    expect(dockerfile).not.toContain("VITE_ICE");
  });
});
