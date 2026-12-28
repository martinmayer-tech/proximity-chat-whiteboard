import pino from "pino";
import { afterEach, describe, expect, it } from "vitest";
import { createAudioSweep, type AudioSweep } from "../src/sweep.ts";
import type { Participant } from "../src/types.ts";
import { fakeAudio, gate, startLive, tick, until } from "./live-harness.ts";

const logger = pino({ level: "silent" });
let sweep: AudioSweep | undefined;
afterEach(() => sweep?.stop());

describe("req-004-audio-sweep", () => {
  it("removes everyone who has no voice place, and nobody else", async () => {
    const audio = fakeAudio();
    const { enter, spaces } = await startLive({ audio });
    const ann = await enter("ann");
    const bob = await enter("bob");
    ann.send({ type: "voice", state: "muted" });
    await ann.next("audio");
    const listed = [ann.me.peerId, bob.me.peerId, "leftover"].map((peerId) => ({ appId: "game", space: "hall", peerId }));
    const removed: string[][] = [];
    audio.removeById = (...ids) => Promise.resolve(void removed.push(ids));
    const asked: (readonly string[])[] = [];
    const participants = (ids: readonly string[]) => Promise.resolve(void asked.push(ids)).then(() => listed);
    sweep = createAudioSweep({ rooms: { participants }, appIds: ["game"], spaces, logger });
    await sweep.run();
    expect(asked).toEqual([["game"]]);
    expect(removed).toEqual([["game", "hall", "leftover"]]);
    // Bob is live with voice off, so his own line removes him and a new token waits for that.
    expect(audio.calls).toEqual([`token ${ann.me.peerId}`, `remove ${bob.me.peerId}`]);
  });

  it("ends the voice of a person who publishes more than two tracks", async () => {
    const lines: string[] = [];
    const recording = pino({}, { write: (line: string) => void lines.push(line) });
    const audio = fakeAudio();
    const { enter, spaces } = await startLive({ audio });
    const people = [await enter("one"), await enter("two"), await enter("three")];
    for (const client of people) {
      client.send({ type: "voice", state: "live" });
      await client.next("audio");
    }
    audio.calls.length = 0;
    const listed = people.map(({ me }, index) => ({ appId: "game", space: "hall", peerId: me.peerId, tracks: index + 1 }));
    sweep = createAudioSweep({ rooms: { participants: () => Promise.resolve(listed) }, appIds: ["game"], spaces, logger: recording });
    await sweep.run();
    // A person who changes the microphone can hold two for a moment.
    const { peerId } = people[2]!.me;
    expect(audio.calls).toEqual([`remove ${peerId}`]);
    expect(people.map(({ me }) => spaces.inVoice("game", "hall", me.peerId))).toEqual([true, true, false]);
    await until(() => people[0]!.all("changed").at(-1)?.person.voice === "off");
    expect(people[0]!.all("changed").at(-1)?.person.peerId).toBe(peerId);
    expect(lines).toHaveLength(1);
    const { level, time, pid, hostname, ...line } = JSON.parse(lines.join("")) as Record<string, unknown>;
    expect([level, typeof time, typeof pid, typeof hostname]).toEqual([40, "number", "number", "string"]);
    expect(line).toEqual({ msg: "audio-tracks-over", app: "game", space: "hall", peerId, tracks: 3 });
  });

  it("removes a person once the audio server is back, after the quick tries gave up", async () => {
    let down = true;
    const present = new Set<string>();
    const audio = fakeAudio({ remove: () => Promise.reject(new Error("down")) });
    audio.removeById = (_app, _space, peerId) => (down ? Promise.reject(new Error("down")) : Promise.resolve(void present.delete(peerId)));
    const harness = await startLive({ audio, removeAttempts: 2 });
    const ann = await harness.enter("ann");
    ann.send({ type: "voice", state: "live" });
    await ann.next("audio");
    present.add(ann.me.peerId);
    harness.spaces.remove(harness.app, "hall", "ann");
    await until(() => harness.logs.some(({ msg }) => msg === "audio-remove-gave-up"));
    const list = () => [...present].map((peerId) => ({ appId: "game", space: "hall", peerId }));
    const participants = () => (down ? Promise.reject(new Error("down")) : Promise.resolve(list()));
    sweep = createAudioSweep({ rooms: { participants }, appIds: ["game"], spaces: harness.spaces, logger, everyMs: 10 });
    sweep.start();
    await tick(30);
    expect(present.size).toBe(1);
    down = false;
    await until(() => present.size === 0);
  });

  it("asks a live peer's line for no second removal while one runs", async () => {
    const removing = gate();
    const audio = fakeAudio({ remove: () => removing.promise });
    const { enter, spaces, app } = await startLive({ audio });
    const ann = await enter("ann");
    ann.send({ type: "voice", state: "live" });
    await ann.next("audio");
    ann.send({ type: "voice", state: "off" });
    await until(() => audio.calls.length === 2);
    const swept = spaces.dropLeftover({ appId: app.id, space: "hall", peerId: ann.me.peerId });
    ann.send({ type: "voice", state: "live" });
    await tick(10);
    expect(audio.calls).toHaveLength(2);
    removing.open();
    await swept;
    await ann.next("audio");
    expect(audio.calls.at(-1)).toBe(`token ${ann.me.peerId}`);
  });

  it("runs one sweep at a time, and none after a stop", async () => {
    const listing = gate<Participant[]>();
    let lists = 0;
    const participants = () => ((lists += 1), listing.promise);
    const { spaces } = await startLive({ audio: fakeAudio() });
    sweep = createAudioSweep({ rooms: { participants }, appIds: ["game"], spaces, logger, everyMs: 5 });
    const first = sweep.run();
    sweep.start();
    await tick(30);
    const second = sweep.run();
    expect(lists).toBe(1);
    listing.open([]);
    await Promise.all([first, second]);
    await until(() => lists >= 2);
    sweep.stop();
    await tick(5);
    const after = lists;
    await tick(30);
    expect(lists).toBe(after);
  });

  it("removes a few at once, and stops when the server fails again and again", async () => {
    const audio = fakeAudio();
    let now = 0;
    let most = 0;
    let calls = 0;
    let fail = false;
    audio.removeById = async () => {
      calls += 1;
      most = Math.max(most, (now += 1));
      await tick(1);
      now -= 1;
      if (fail) throw new Error("down");
    };
    const { spaces } = await startLive({ audio });
    const listed = Array.from({ length: 50 }, (_, index) => ({ appId: "game", space: "hall", peerId: `p${index}` }));
    sweep = createAudioSweep({ rooms: { participants: () => Promise.resolve(listed) }, appIds: ["game"], spaces, logger });
    await sweep.run();
    expect(calls).toBe(50);
    expect(most).toBe(8);
    calls = 0;
    fail = true;
    await sweep.run();
    expect(calls).toBeLessThanOrEqual(11);
  });

  it("stays silent when everyone it found has voice on", async () => {
    const lines: string[] = [];
    const recording = pino({}, { write: (line: string) => void lines.push(line) });
    const { enter, spaces } = await startLive({ audio: fakeAudio() });
    const ann = await enter("ann");
    ann.send({ type: "voice", state: "live" });
    await ann.next("audio");
    const listed = [{ appId: "game", space: "hall", peerId: ann.me.peerId }];
    sweep = createAudioSweep({ rooms: { participants: () => Promise.resolve(listed) }, appIds: ["game"], spaces, logger: recording });
    await sweep.run();
    expect(lines).toEqual([]);
  });

  it("holds a new token back until a leftover of the same peer is gone", async () => {
    const removing = gate();
    const audio = fakeAudio({ remove: () => removing.promise });
    const { enter, spaces } = await startLive({ audio });
    const ann = await enter("ann");
    const swept = spaces.dropLeftover({ appId: "game", space: "hall", peerId: ann.me.peerId });
    ann.send({ type: "voice", state: "live" });
    await ann.next("changed");
    await tick(10);
    expect(audio.calls).toEqual([`remove ${ann.me.peerId}`]);
    removing.open();
    expect(await swept).toBe(true);
    await ann.next("audio");
  });

  it("starts no later sweep when the stop comes during one", async () => {
    const listing = gate<Participant[]>();
    let lists = 0;
    const participants = () => ((lists += 1), listing.promise);
    const { spaces } = await startLive({ audio: fakeAudio() });
    sweep = createAudioSweep({ rooms: { participants }, appIds: ["game"], spaces, logger, everyMs: 5 });
    sweep.start();
    await until(() => lists === 1);
    sweep.stop();
    listing.open([]);
    await tick(30);
    expect(lists).toBe(1);
  });

  it("logs a count, never an error text", async () => {
    const lines: string[] = [];
    const recording = pino({}, { write: (line: string) => void lines.push(line) });
    const { spaces } = await startLive({ audio: fakeAudio() });
    let answer: () => Promise<Participant[]> = () => Promise.reject(new Error("private words"));
    sweep = createAudioSweep({ rooms: { participants: () => answer() }, appIds: ["game"], spaces, logger: recording });
    await sweep.run();
    expect(lines).toEqual([]);
    answer = () => Promise.resolve([{ appId: "game", space: "hall", peerId: "leftover" }]);
    await sweep.run();
    expect(JSON.parse(lines.join(""))).toMatchObject({ msg: "audio-leftovers-removed", count: 1 });
  });
});
