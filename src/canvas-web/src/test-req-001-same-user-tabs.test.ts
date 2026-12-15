import { describe, expect, it } from "vitest";
import { voicePeers } from "./voice.ts";

const user = (id: string) => ({ id, name: id, colour: "#d62828" });

describe("REQ-001 same user tabs", () => {
  const states = new Map<number, unknown>([
    [1, { user: user("me"), cursor: null, voice: { muted: false } }],
    [2, { user: user("me"), cursor: null, voice: { muted: false } }],
    [3, { user: user("other"), cursor: null, voice: { muted: false } }],
  ]);

  it("AC-1 leaves out the own user's other tabs", () => {
    expect(voicePeers(states, 1, "me")).toEqual([{ clientId: 3, name: "other", muted: false }]);
  });

  it("AC-2 keeps every other person, and keeps all peers with no own user id", () => {
    expect(voicePeers(states, 1, "someone")).toHaveLength(2);
    expect(voicePeers(states, 1)).toHaveLength(2);
  });
});
