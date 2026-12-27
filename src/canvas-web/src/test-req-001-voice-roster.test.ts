import { colourForUser } from "board-model";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { voiceRoster } from "./voice.ts";
import { VoiceRoster } from "./voice-roster.tsx";

const person = (id: string, name: string, cursor: { x: number; y: number } | null, voice: unknown) => ({
  user: { id, name, colour: colourForUser(id) },
  cursor,
  voice,
});

describe("req-001-voice-roster: the voice bar lists everyone in voice", () => {
  const states = new Map<number, unknown>([
    [1, person("user-me", "Me", { x: 0, y: 0 }, { muted: false })],
    [2, person("user-ada", "Ada", { x: 10, y: 0 }, { muted: false })],
    [3, person("user-bo", "Bo", null, { muted: true, position: { x: 5, y: 5 } })],
    [4, person("user-cy", "Cy", { x: 20, y: 0 }, null)],
    [5, { user: "malformed" }],
  ]);

  it("AC-1: lists each other peer in voice, and skips peers out of voice and malformed states", () => {
    expect(voiceRoster(states, 1, "user-me")).toEqual([
      { clientId: 2, name: "Ada", muted: false, onBoard: true },
      { clientId: 3, name: "Bo", muted: true, onBoard: false },
    ]);
  });

  it("AC-2: the list marks a muted peer and a peer with no cursor", () => {
    const html = renderToStaticMarkup(createElement(VoiceRoster, { entries: voiceRoster(states, 1, "user-me") }));
    expect(html).toContain('data-testid="voice-roster"');
    expect(html).toContain("<li>Ada</li>");
    expect(html).toContain("<li>Bo (muted, off board)</li>");
  });

  it("AC-3: with no other peer in voice, the voice bar shows no list", () => {
    const html = renderToStaticMarkup(createElement(VoiceRoster, { entries: [] }));
    expect(html).toBe("");
  });

  it("AC-2: names render as text, never as markup", () => {
    const entries = voiceRoster(new Map([[2, person("user-x", "<b>x</b>", null, { muted: false })]]), 1);
    expect(renderToStaticMarkup(createElement(VoiceRoster, { entries }))).toContain("&lt;b&gt;x&lt;/b&gt; (off board)");
  });
});
