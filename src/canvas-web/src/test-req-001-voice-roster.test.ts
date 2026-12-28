import { colourForUser } from "board-model";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VoiceRoster, voiceRoster } from "./voice-roster.tsx";

const state = (id: string, cursor: { x: number; y: number } | null) => ({ user: { id, name: id, colour: colourForUser(id) }, cursor });
const ada = { userId: "user-ada", name: "Ada", muted: false };
const bo = { userId: "user-bo", name: "Bo", muted: true };

describe("req-001-voice-roster: the voice bar lists everyone in voice", () => {
  const states = new Map<number, unknown>([
    [2, state("user-ada", null)],
    // One tab with a cursor puts the person on the board.
    [3, state("user-ada", { x: 10, y: 0 })],
    [4, state("user-bo", null)],
    [5, state("user-cy", { x: 20, y: 0 })],
    [6, { user: "malformed" }],
  ]);

  it("AC-1: joins each voice to the cursors of the same person", () => {
    expect(voiceRoster([ada, bo], states)).toEqual([
      { ...ada, onBoard: true },
      { ...bo, onBoard: false },
    ]);
  });

  it("AC-1: a person in voice with no presence yet reads as off board", () => {
    expect(voiceRoster([ada], new Map())).toEqual([{ ...ada, onBoard: false }]);
  });

  it("AC-2: the list marks a muted peer and a peer with no cursor", () => {
    const html = renderToStaticMarkup(createElement(VoiceRoster, { entries: voiceRoster([ada, bo], states) }));
    expect(html).toContain('data-testid="voice-roster"');
    expect(html).toContain("<li>Ada</li>");
    expect(html).toContain("<li>Bo (muted, off board)</li>");
  });

  it("AC-3: with no other peer in voice, the voice bar shows no list", () => {
    expect(renderToStaticMarkup(createElement(VoiceRoster, { entries: [] }))).toBe("");
  });

  it("AC-2: names render as text, never as markup", () => {
    const entries = voiceRoster([{ userId: "user-x", name: "<b>x</b>", muted: false }], new Map());
    expect(renderToStaticMarkup(createElement(VoiceRoster, { entries }))).toContain("&lt;b&gt;x&lt;/b&gt; (off board)");
  });
});
