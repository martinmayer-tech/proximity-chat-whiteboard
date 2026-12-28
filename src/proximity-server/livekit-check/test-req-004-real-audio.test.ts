import { RoomServiceClient } from "livekit-server-sdk";
import pino from "pino";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createSpaces } from "../src/spaces.ts";
import { createAudioSweep } from "../src/sweep.ts";
import { type Heard, openVoices, type Voices } from "./browser.ts";
import { app, type LiveKit, startLiveKit } from "./livekit.ts";

const board = app("whiteboard");
let live: LiveKit;
let voices: Voices;
let closeBrowser = () => Promise.resolve();

beforeAll(async () => {
  live = await startLiveKit();
  const opened = await openVoices();
  voices = opened.voices;
  closeBrowser = opened.close;
});

afterAll(async () => {
  await closeBrowser();
  await live?.stop();
});

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Asks LiveKit about a token the way its client does, without a browser. */
async function validate(token: string, room?: string): Promise<number> {
  const query = new URLSearchParams({ access_token: token, ...(room && { room }) });
  return (await fetch(`${live.apiUrl}/rtc/validate?${query.toString()}`)).status;
}

async function enter(space: string, peerId: string, speak: boolean): Promise<string> {
  const token = await live.audio.token(board, space, peerId);
  expect(await voices.join(peerId, live.audio.url, token, speak)).toEqual({
    room: `whiteboard/${space}`,
    identity: peerId,
  });
  return token;
}

const isHeard = (heard: Heard) => heard.bytes > 0 && heard.energy > 0;

async function untilHeard(me: string, other: string): Promise<void> {
  await expect.poll(async () => isHeard(await voices.heard(me, other)), { timeout: 10_000 }).toBe(true);
}

describe("req-004-space-audio: a real LiveKit server", () => {
  it("refuses a room that the service did not create", async () => {
    const token = await live.audio.token(board, "made", "peer-room");
    expect(await validate(token)).toBe(200);
    const rooms = new RoomServiceClient(live.apiUrl, live.apiKey, live.apiSecret);
    await rooms.deleteRoom("whiteboard/made");
    expect(await validate(token)).toBe(404);
    expect(await voices.join("peer-room", live.audio.url, token, false)).toEqual({ refused: "NotAllowed" });
    expect(await rooms.listRooms(["whiteboard/made"])).toEqual([]);
  });

  it("lets a token into its own room only", async () => {
    await live.audio.token(board, "second", "someone");
    const token = await live.audio.token(board, "first", "peer-own");
    // The address asks for another room, and the token's own room wins.
    expect(await validate(token, "whiteboard/second")).toBe(200);
    expect(await voices.join("peer-own", `${live.audio.url}?room=whiteboard/second`, token, false)).toEqual({
      room: "whiteboard/first",
      identity: "peer-own",
    });
    const rooms = new RoomServiceClient(live.apiUrl, live.apiKey, live.apiSecret);
    expect(await rooms.listParticipants("whiteboard/second")).toEqual([]);
    // The token also opens none of the room calls.
    for (const [method, body] of [
      ["CreateRoom", { name: "whiteboard/third" }],
      ["ListParticipants", { room: "whiteboard/first" }],
      ["RemoveParticipant", { room: "whiteboard/first", identity: "someone" }],
    ] as const) {
      const reply = await fetch(`${live.apiUrl}/twirp/livekit.RoomService/${method}`, {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      expect(reply.status, method).toBe(401);
    }
  });

  it("lets a token send the microphone and nothing else", async () => {
    await enter("mic", "speaker", true);
    await enter("mic", "watcher", false);
    expect(await voices.overreach("speaker")).toEqual([]);
    await pause(500);
    expect(await voices.dataCount("watcher")).toBe(0);
    expect(await voices.published("watcher", "speaker")).toEqual(["microphone"]);
  });

  it("names each newcomer through a signed webhook", async () => {
    await enter("hook:1", "newcomer", false);
    await expect
      .poll(() => live.joined)
      .toContainEqual({ appId: "whiteboard", space: "hook:1", peerId: "newcomer" });
    expect(live.refused).toEqual([]);
  });

  it("keeps a removed peer out, with the old token and the refreshed one", async () => {
    const old = await enter("removal", "gone", false);
    await expect.poll(() => voices.heldToken("gone")).not.toBe(old);
    const refreshed = await voices.heldToken("gone");
    expect(await validate(old)).toBe(200);
    expect(await validate(refreshed)).toBe(200);

    await live.audio.remove(board, "removal", "gone");
    await expect.poll(() => voices.ended("gone")).toBe("PARTICIPANT_REMOVED");
    for (const token of [old, refreshed]) {
      expect(await validate(token)).toBe(401);
      expect(await voices.join("gone-again", live.audio.url, token, false)).toEqual({ refused: "NotAllowed" });
    }

    // The same peer turns voice on again, at once.
    await live.audio.remove(board, "removal", "gone");
    await enter("removal", "gone", false);
  });

  it("revokes a token that its peer never used", async () => {
    const token = await live.audio.token(board, "unused", "early");
    await live.audio.remove(board, "unused", "early");
    expect(await validate(token)).toBe(401);
  });

  it("holds the speaker's list against a listener who asks anyway", async () => {
    await enter("list", "talker", true);
    await enter("list", "near", false);
    await enter("list", "far", false);
    await voices.allowOnly("talker", ["near"]);
    await pause(300);
    expect(await voices.ask("near", "talker")).toBe(1);
    expect(await voices.ask("far", "talker")).toBe(1);
    await untilHeard("near", "talker");
    await pause(1500);
    expect(await voices.heard("far", "talker")).toEqual({ bytes: 0, energy: 0 });

    // The same listener hears the voice once the speaker adds them, and the first one stops.
    await voices.allowOnly("talker", ["far"]);
    await untilHeard("far", "talker");
    await pause(300);
    const before = await voices.heard("near", "talker");
    await pause(1000);
    expect((await voices.heard("near", "talker")).bytes - before.bytes).toBe(0);
  });

  it("brings 20 voices to one listener", async () => {
    const speakers = Array.from({ length: 20 }, (_, index) => `voice-${index}`);
    await Promise.all(speakers.map((peerId) => enter("crowd", peerId, true)));
    await enter("crowd", "listener", false);
    for (const peerId of speakers) {
      await expect.poll(() => voices.published("listener", peerId)).toEqual(["microphone"]);
      await voices.ask("listener", peerId);
    }
    for (const peerId of speakers) await untilHeard("listener", peerId);
  });
});

describe("req-004-audio-sweep: a real LiveKit server", () => {
  it("removes a peer that an earlier run of the service left behind", async () => {
    await enter("leftover", "ghost", true);
    const logger = pino({ level: "silent" });
    // New spaces know nobody, as after a crash.
    const tickets = { issue: () => ({ ticket: "", expiresAt: "" }), take: () => false, void: () => undefined };
    const spaces = createSpaces({ audio: live.audio, tickets, logger });
    const foreign = createAudioSweep({ rooms: live.audio, appIds: ["other"], spaces, logger });
    await foreign.run();
    expect(await live.audio.participants(["whiteboard"])).toContainEqual({ appId: "whiteboard", space: "leftover", peerId: "ghost", tracks: 1 });
    expect(await voices.ended("ghost")).toBeNull();

    const sweep = createAudioSweep({ rooms: live.audio, appIds: ["whiteboard"], spaces, logger });
    await sweep.run();
    await expect.poll(() => voices.ended("ghost")).toBe("PARTICIPANT_REMOVED");
    await expect.poll(() => live.audio.participants(["whiteboard"])).toEqual([]);
    await spaces.close();
  });
});
