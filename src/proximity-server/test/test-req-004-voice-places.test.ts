import { describe, expect, it } from "vitest";
import type { LiveClient } from "./live-client.ts";
import { fakeAudio, gate, makeApp, startLive, tick, until } from "./live-harness.ts";

const voice = (client: LiveClient, state: "off" | "muted" | "live") => client.send({ type: "voice", state });

describe("req-004-voice-places", () => {
  it("gives a voice place, tells everyone, and sends the audio address", async () => {
    const audio = fakeAudio();
    const { enter, spaces } = await startLive({ audio });
    const ann = await enter("ann", { position: { x: 1, y: 1 } });
    const bob = await enter("bob");
    expect(ann.all("welcome")[0]?.voice).toBe(true);
    voice(ann, "muted");
    const { peerId } = ann.me;
    expect((await bob.next("changed")).person).toEqual({ ...ann.me, voice: "muted" });
    expect((await ann.next("changed")).person.voice).toBe("muted");
    expect(await ann.next("audio")).toEqual({ type: "audio", url: "ws://audio.test", token: `game/hall/${peerId}/1` });
    expect(spaces.inVoice("game", "hall", peerId)).toBe(true);
    expect(spaces.inVoice("game", "yard", peerId)).toBe(false);
    expect(spaces.inVoice("game", "hall", bob.me.peerId)).toBe(false);
    expect(spaces.inVoice("game", "hall", "nobody")).toBe(false);

    voice(ann, "live");
    expect((await bob.next("changed")).person.voice).toBe("live");
    ann.send({ type: "audio" });
    expect((await ann.next("audio")).token).toBe(`game/hall/${peerId}/2`);

    voice(ann, "live");
    voice(ann, "off");
    expect((await bob.next("changed")).person.voice).toBe("off");
    expect(spaces.inVoice("game", "hall", peerId)).toBe(false);
    expect(audio.calls).toEqual([`token ${peerId}`, `token ${peerId}`, `remove ${peerId}`]);
    expect(bob.all("audio")).toEqual([]);
  });

  it("sends a waiting move with a voice change, and only once", async () => {
    const { enter } = await startLive({ audio: fakeAudio(), batchMs: 60 });
    const ann = await enter("ann");
    const bob = await enter("bob");
    ann.send({ type: "move", position: { x: 1, y: 0 } });
    await bob.next("moved");
    ann.send({ type: "move", position: { x: 2, y: 0 } });
    voice(ann, "live");
    expect((await bob.next("changed")).person.position).toEqual({ x: 2, y: 0 });
    const cat = await enter("cat");
    expect(cat.all("welcome")[0]?.people[0]?.position).toEqual({ x: 2, y: 0 });
    await tick(80);
    expect(bob.all("moved").flatMap(({ moves }) => moves)).toHaveLength(1);
  });

  it("refuses voice on a service without audio", async () => {
    const { enter } = await startLive();
    const ann = await enter("ann");
    voice(ann, "live");
    expect(await ann.next("refused")).toEqual({ type: "refused", code: "no-voice" });
    voice(ann, "off");
    ann.send({ type: "audio" });
    expect((await ann.next("refused")).code).toBe("no-voice");
    expect(ann.all("changed")).toEqual([]);
  });

  it("refuses an audio token to a person whose voice is off", async () => {
    const audio = fakeAudio();
    const { enter } = await startLive({ audio });
    const ann = await enter("ann");
    ann.send({ type: "audio" });
    expect((await ann.next("refused")).code).toBe("no-voice");
    expect(audio.calls).toEqual([]);
  });

  it("counts everyone with voice on against the places", async () => {
    const { enter } = await startLive({ audio: fakeAudio(), app: makeApp({ maxVoice: 1 }) });
    const ann = await enter("ann");
    const bob = await enter("bob");
    voice(ann, "muted");
    await ann.next("audio");
    voice(bob, "live");
    expect((await bob.next("refused")).code).toBe("voice-full");
    voice(ann, "live");
    await ann.next("changed");
    expect((await ann.next("changed")).person.voice).toBe("live");
    voice(ann, "off");
    await until(() => bob.all("changed").length === 3);
    voice(bob, "live");
    await bob.next("audio");
  });

  it("gives the place back when no token comes", async () => {
    const audio = fakeAudio({ token: () => Promise.reject(new Error("private words")) });
    const harness = await startLive({ audio });
    const ann = await harness.enter("ann");
    voice(ann, "live");
    expect((await ann.next("refused")).code).toBe("audio-unavailable");
    expect(ann.all("changed").map(({ person }) => person.voice)).toEqual(["live", "off"]);
    expect(harness.logs).toContainEqual(expect.objectContaining({ msg: "audio-token-failed", peerId: ann.me.peerId }));
    expect(harness.logText()).not.toContain("private words");
  });

  it("keeps the place when only a renewal fails", async () => {
    let down = false;
    const audio = fakeAudio({ token: () => (down ? Promise.reject(new Error("down")) : Promise.resolve("t")) });
    const { enter, spaces } = await startLive({ audio });
    const ann = await enter("ann");
    voice(ann, "live");
    await ann.next("audio");
    down = true;
    ann.send({ type: "audio" });
    expect((await ann.next("refused")).code).toBe("audio-unavailable");
    expect(spaces.inVoice("game", "hall", ann.me.peerId)).toBe(true);
    down = false;
    ann.send({ type: "audio" });
    expect((await ann.next("audio")).token).toBe("t");
  });

  it("sends no token that comes after the person left voice, and removes them once it is there", async () => {
    const token = gate<string>();
    const audio = fakeAudio({ token: () => token.promise });
    const { enter } = await startLive({ audio });
    const ann = await enter("ann");
    voice(ann, "live");
    ann.send({ type: "audio" });
    await until(() => audio.calls.length === 1);
    voice(ann, "off");
    await ann.next("changed");
    await ann.next("changed");
    const { peerId } = ann.me;
    expect(audio.calls).toEqual([`token ${peerId}`]);
    token.open("late");
    await until(() => audio.calls.length === 2);
    expect(audio.calls).toEqual([`token ${peerId}`, `remove ${peerId}`]);
    await tick(10);
    expect(ann.all("audio")).toEqual([]);
    expect(ann.all("refused")).toEqual([]);
  });

  it("removes a listed peer both now and after a renewal that still runs", async () => {
    const renewal = gate<string>();
    let first = true;
    const audio = fakeAudio({ token: () => (first ? ((first = false), Promise.resolve("t")) : renewal.promise) });
    const { enter } = await startLive({ audio });
    const ann = await enter("ann");
    voice(ann, "live");
    await ann.next("audio");
    ann.send({ type: "audio" });
    await until(() => audio.calls.length === 2);
    voice(ann, "off");
    await until(() => audio.calls.length === 3);
    renewal.open("late");
    await until(() => audio.calls.length === 4);
    expect(audio.calls.slice(2)).toEqual([`remove ${ann.me.peerId}`, `remove ${ann.me.peerId}`]);
  });

  it("removes nobody for a token call that failed, before or after the person left voice", async () => {
    const token = gate<string>();
    const audio = fakeAudio({ token: () => token.promise });
    const { enter } = await startLive({ audio });
    const ann = await enter("ann");
    voice(ann, "live");
    await until(() => audio.calls.length === 1);
    voice(ann, "off");
    voice(ann, "live");
    await until(() => ann.all("changed").length === 3);
    // The second ask waits for the first call, whose token could still arrive.
    expect(audio.calls).toHaveLength(1);
    token.fail(new Error("down"));
    expect((await ann.next("refused")).code).toBe("audio-unavailable");
    voice(ann, "live");
    await ann.next("refused");
    const call = `token ${ann.me.peerId}`;
    expect(audio.calls).toEqual([call, call, call]);
  });

  it("asks once and removes once for many quick toggles", async () => {
    const removed = gate();
    const audio = fakeAudio({ remove: () => removed.promise });
    const { enter } = await startLive({ audio });
    const ann = await enter("ann");
    voice(ann, "live");
    await ann.next("audio");
    for (let count = 0; count < 5; count++) {
      voice(ann, "off");
      voice(ann, "live");
    }
    await until(() => ann.all("changed").length === 11);
    removed.open();
    await ann.next("audio");
    const { peerId } = ann.me;
    expect(audio.calls).toEqual([`token ${peerId}`, `remove ${peerId}`, `token ${peerId}`]);
    await tick(10);
    expect(ann.all("audio")).toHaveLength(2);
  });

  it("tries a removal that gave up once more when the person leaves voice again", async () => {
    let down = true;
    const audio = fakeAudio({
      token: () => (down ? Promise.reject(new Error("down")) : Promise.resolve("t")),
      remove: () => (down ? Promise.reject(new Error("down")) : Promise.resolve()),
    });
    const { enter } = await startLive({ audio, removeAttempts: 1 });
    const ann = await enter("ann");
    down = false;
    voice(ann, "live");
    await ann.next("audio");
    down = true;
    voice(ann, "off");
    voice(ann, "live");
    await ann.next("refused");
    await until(() => audio.calls.length === 4);
    const { peerId } = ann.me;
    expect(audio.calls).toEqual([`token ${peerId}`, `remove ${peerId}`, `token ${peerId}`, `remove ${peerId}`]);
  });

  it("asks for a new token only after the last removal", async () => {
    const removed = gate();
    const audio = fakeAudio({ remove: () => removed.promise });
    const { enter } = await startLive({ audio });
    const ann = await enter("ann");
    voice(ann, "live");
    await ann.next("audio");
    voice(ann, "off");
    voice(ann, "live");
    await until(() => ann.all("changed").length === 3);
    await tick(10);
    expect(audio.calls).toHaveLength(2);
    removed.open();
    await ann.next("audio");
    expect(audio.calls[2]).toBe(`token ${ann.me.peerId}`);
  });

  it("removes a peer whose socket or token ends", async () => {
    const audio = fakeAudio();
    const { enter, connect, allow } = await startLive({ audio });
    const ann = await enter("ann");
    voice(ann, "live");
    await ann.next("audio");
    ann.socket.terminate();
    await until(() => audio.calls.at(-1) === `remove ${ann.me.peerId}`);
    allow("short", { expiresAt: Date.now() + 60 });
    const bob = await connect();
    bob.send({ type: "join", accessToken: "short" });
    const { peerId } = await bob.next("welcome");
    voice(bob, "live");
    expect((await bob.closed).code).toBe(4401);
    expect(audio.calls.at(-1)).toBe(`remove ${peerId}`);
  });

  it("tries a failed removal again, and logs ids only", async () => {
    let fails = 2;
    const audio = fakeAudio({ remove: () => (fails-- > 0 ? Promise.reject(new Error("private words")) : Promise.resolve()) });
    const harness = await startLive({ audio });
    const ann = await harness.enter("ann");
    voice(ann, "live");
    await ann.next("audio");
    voice(ann, "off");
    await until(() => audio.calls.length === 4);
    const { peerId } = ann.me;
    const failed = harness.logs.filter(({ msg }) => msg === "audio-remove-failed");
    expect(failed).toEqual([1, 2].map((attempt) => expect.objectContaining({ app: "game", space: "hall", peerId, attempt }) as unknown));
    expect(harness.logText()).not.toContain("private words");
  });

  it("gives up after the last try, and the restart waits for the tries", async () => {
    const audio = fakeAudio({ remove: () => Promise.reject(new Error("down")) });
    const harness = await startLive({ audio, removeAttempts: 3 });
    const ann = await harness.enter("ann");
    voice(ann, "live");
    await ann.next("audio");
    await harness.live.close();
    expect(audio.calls.filter((call) => call.startsWith("remove"))).toHaveLength(3);
    expect(harness.logs.filter(({ msg }) => msg === "audio-remove-gave-up")).toHaveLength(1);
  });

  it("limits voice and audio frames, but always lets a person leave voice", async () => {
    const { enter, spaces } = await startLive({ audio: fakeAudio() });
    const ann = await enter("ann");
    voice(ann, "live");
    for (let count = 0; count < 10; count++) ann.send({ type: "audio" });
    expect((await ann.next("refused")).code).toBe("rate-limited");
    voice(ann, "muted");
    expect((await ann.next("refused")).code).toBe("rate-limited");
    expect(ann.all("refused")).toHaveLength(2);
    voice(ann, "off");
    await until(() => !spaces.inVoice("game", "hall", ann.me.peerId));
  });
});
