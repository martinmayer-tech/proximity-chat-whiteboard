import { describe, expect, it } from "vitest";
import { isOfferer, parseIceServers, voicePeers } from "./voice.ts";

const user = (id: string) => ({ id, name: id, colour: "#d62828" });

describe("REQ-003 voice mesh", () => {
  it("lists the other voice peers and skips its own state and states out of voice", () => {
    const states = new Map<number, unknown>([
      [1, { user: user("me"), cursor: null, voice: { muted: false } }],
      [2, { user: user("a"), cursor: null, voice: { muted: true } }],
      [3, { user: user("b"), cursor: null, voice: null }],
      [4, { cursor: null, voice: { muted: false } }],
      [5, { user: user("c"), cursor: { x: 1, y: 1 }, voice: { muted: false } }],
    ]);
    expect(voicePeers(states, 1)).toEqual([
      { clientId: 2, name: "a", muted: true },
      { clientId: 5, name: "c", muted: false },
    ]);
  });

  it("lets the lower client id send the offer", () => {
    expect(isOfferer(3, 9)).toBe(true);
    expect(isOfferer(9, 3)).toBe(false);
  });

  it("reads ICE servers from JSON and falls back to none", () => {
    expect(parseIceServers(undefined)).toEqual([]);
    expect(parseIceServers("not json")).toEqual([]);
    expect(parseIceServers('[{"urls":"stun:stun.example.test:3478"}]')).toEqual([{ urls: "stun:stun.example.test:3478" }]);
    expect(parseIceServers('[{"urls":["turn:t.example.test"],"username":"u","credential":"c"}]')).toEqual([
      { urls: ["turn:t.example.test"], username: "u", credential: "c" },
    ]);
    expect(parseIceServers('[{"urls":5}]')).toEqual([]);
    expect(parseIceServers('{"urls":"stun:x"}')).toEqual([]);
  });
});
