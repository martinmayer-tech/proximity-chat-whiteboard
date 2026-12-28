import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { VoiceView } from "./board-voice.ts";
import { find } from "./hook-runtime.ts";
import { VoiceControls } from "./VoiceBar.tsx";

const calm: VoiceView = { status: "off", muted: false, offered: true, ready: true, away: false, notice: null, people: [] };

function setUp(change: Partial<VoiceView> = {}) {
  const calls = { join: vi.fn(() => Promise.resolve()), leave: vi.fn(), setMuted: vi.fn() };
  const props = { view: { ...calm, ...change }, calls, roster: [] };
  const buttons = find(VoiceControls(props), "button");
  const button = (id: string) => buttons.find((entry) => entry["data-testid"] === id);
  return { calls, button, ids: buttons.map((entry) => entry["data-testid"]), html: renderToStaticMarkup(createElement(VoiceControls, props)) };
}
const click = (button: Record<string, unknown> | undefined) => (button?.["onClick"] as () => void)();

describe("req-002-voice-bar: the controls keep their names", () => {
  it("AC-1: out of voice, the bar offers Join voice", () => {
    const { ids, button, calls } = setUp();
    expect(ids).toEqual(["voice-join"]);
    expect(button("voice-join")).toMatchObject({ children: "Join voice", disabled: false });
    click(button("voice-join"));
    expect(calls.join).toHaveBeenCalledOnce();
  });

  it("AC-1: the button waits for the space, and for a join that runs", () => {
    expect(setUp({ ready: false }).button("voice-join")?.["disabled"]).toBe(true);
    expect(setUp({ status: "joining" }).button("voice-join")?.["disabled"]).toBe(true);
  });

  it.each(["on", "reconnecting"] as const)("AC-1: while %s, the bar offers Mute and Leave voice", (status) => {
    const { ids, button, calls } = setUp({ status });
    expect(ids).toEqual(["voice-mute", "voice-leave"]);
    expect(button("voice-mute")).toMatchObject({ children: "Mute", "aria-pressed": false });
    click(button("voice-mute"));
    expect(calls.setMuted).toHaveBeenCalledWith(true);
    click(button("voice-leave"));
    expect(calls.leave).toHaveBeenCalledOnce();
  });

  it("AC-1: a muted person gets Unmute", () => {
    const { button, calls } = setUp({ status: "on", muted: true });
    expect(button("voice-mute")).toMatchObject({ children: "Unmute", "aria-pressed": true });
    click(button("voice-mute"));
    expect(calls.setMuted).toHaveBeenCalledWith(false);
  });

  it("AC-1: a drop of the audio shows as reconnecting", () => {
    expect(setUp({ status: "reconnecting" }).html).toContain("Reconnecting voice");
    expect(setUp({ status: "on" }).html).not.toContain("Reconnecting voice");
  });

  it("AC-2: a person out of voice sees that the list is away", () => {
    const { ids, html } = setUp({ away: true });
    expect(ids).toEqual(["voice-join"]);
    expect(html).toContain("Reconnecting voice");
  });

  it("AC-3: without voice, the bar shows the reason and no button", () => {
    const { ids, html } = setUp({ offered: false, notice: { text: "Voice needs sign-in", error: false } });
    expect(ids).toEqual([]);
    expect(html).toContain('data-testid="voice-note"');
    expect(html).toContain("Voice needs sign-in");
    expect(html).not.toContain('role="alert"');
  });

  it("AC-1: a failure shows as an alert", () => {
    const { ids, html } = setUp({ notice: { text: "Microphone blocked", error: true } });
    expect(ids).toEqual(["voice-join"]);
    expect(html).toContain('<span class="voice-error" data-testid="voice-error" role="alert">Microphone blocked</span>');
  });
});
