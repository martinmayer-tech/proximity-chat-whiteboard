import { randomBytes } from "node:crypto";
import { decodeJwt, jwtVerify } from "jose";
import { AccessToken } from "livekit-server-sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAudio } from "../src/audio.ts";
import { type App, type Audio, type AudioRooms, Refusal } from "../src/types.ts";
import { TwirpStub } from "./twirp-stub.ts";

const app: App = {
  id: "whiteboard",
  clientId: "canvas-web",
  origins: ["http://localhost:5173"],
  entry: "open",
  distances: { reference: 300, fadeStart: 1500, silence: 2000, close: 2400 },
  nearest: 20,
  maxPeople: 100,
  maxVoice: 50,
  messages: { keep: 200, hours: 24, maxLength: 500, perWindow: 10, windowSeconds: 10 },
};
const publicUrl = "wss://voice.example.test";
const apiKey = "proximity";
const NOT_THERE = { status: 404, body: JSON.stringify({ code: "not_found", msg: "participant does not exist" }) };

interface VideoClaims {
  video: Record<string, unknown>;
  nbf: number;
}

let apiSecret: string;
let stub: TwirpStub;
let apiUrl: string;
let audio: Audio & AudioRooms;
const warn = vi.fn();

const open = (options: { apiUrl?: string; timeoutMs?: number } = {}) =>
  createAudio({ apiUrl, publicUrl, apiKey, apiSecret, logger: { warn }, ...options });

const refusal = (work: Promise<unknown>) =>
  work.then(
    () => undefined,
    (err: unknown) => (err instanceof Refusal ? { status: err.status, code: err.code } : err),
  );

beforeEach(async () => {
  warn.mockReset();
  apiSecret = randomBytes(32).toString("hex");
  stub = new TwirpStub();
  apiUrl = await stub.start();
  audio = open();
});

afterEach(() => stub.stop());

describe("req-004-space-audio: tokens", () => {
  it("gives the public address and never the internal one", () => {
    expect(audio.url).toBe(publicUrl);
  });

  it("creates the room, then gives a token for that room and peer", async () => {
    const token = await audio.token(app, "board:42", "peer-1");
    expect(stub.calls.map((call) => call.method)).toEqual(["CreateRoom"]);
    expect(stub.calls[0]?.body).toMatchObject({ name: "whiteboard/board:42", emptyTimeout: 300, departureTimeout: 20 });

    const { payload } = await jwtVerify(token, new TextEncoder().encode(apiSecret), { issuer: apiKey });
    expect(payload.sub).toBe("peer-1");
    expect(payload.exp! - payload.nbf!).toBe(30);
    expect(payload.video).toEqual({
      roomJoin: true,
      room: "whiteboard/board:42",
      canPublish: true,
      canPublishSources: ["microphone"],
      canSubscribe: true,
      canPublishData: false,
      canUpdateOwnMetadata: false,
    });
    // The name of a person stays out of the audio server.
    expect(payload).not.toHaveProperty("name");
  });

  it("signs the room calls with a token that creates rooms and joins none", async () => {
    await audio.token(app, "board-1", "peer-1");
    const bearer = stub.calls[0]?.headers.authorization?.replace("Bearer ", "") ?? "";
    expect(decodeJwt<VideoClaims>(bearer).video).toEqual({ roomCreate: true });
  });

  it("creates the room again for each token, because an empty room lapses", async () => {
    await audio.token(app, "board-1", "peer-1");
    await audio.token(app, "board-1", "peer-2");
    expect(stub.calls.map((call) => call.method)).toEqual(["CreateRoom", "CreateRoom"]);
  });

  it.each([
    ["an outage", { status: 503, body: JSON.stringify({ code: "unavailable", msg: "down" }) }, 503],
    ["a wrong key", { status: 401, body: JSON.stringify({ code: "unauthenticated", msg: "no" }) }, 401],
    ["a reply that is no JSON", { status: 200, body: "<html>" }, undefined],
  ])("refuses after %s", async (_name, reply, status) => {
    stub.replies.set("CreateRoom", reply);
    expect(await refusal(audio.token(app, "board-1", "peer-1"))).toEqual({ status: 503, code: "audio-unavailable" });
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      { app: "whiteboard", space: "board-1", peerId: "peer-1", status },
      "audio room not created",
    );
  });

  it("refuses when nothing listens at the address", async () => {
    await stub.stop();
    expect(await refusal(audio.token(app, "board-1", "peer-1"))).toEqual({ status: 503, code: "audio-unavailable" });
    stub = new TwirpStub();
    await stub.start();
  });

  it("gives up on a server that never answers", async () => {
    stub.replies.set("CreateRoom", "hang");
    const started = Date.now();
    const quick = open({ timeoutMs: 100 });
    expect(await refusal(quick.token(app, "board-1", "peer-1"))).toEqual({ status: 503, code: "audio-unavailable" });
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it("waits 5 seconds by default", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    await audio.token(app, "board-1", "peer-1");
    await audio.remove(app, "board-1", "peer-1");
    expect(timeout.mock.calls).toEqual([[5000], [5000]]);
    timeout.mockRestore();
  });
});

describe("req-004-space-audio: removal", () => {
  it("removes the peer and revokes every token up to now", async () => {
    const before = Math.floor(Date.now() / 1000);
    await audio.remove(app, "board:42", "peer-1");
    const after = Math.floor(Date.now() / 1000);
    expect(stub.calls.map((call) => call.method)).toEqual(["RemoveParticipant"]);
    const body = stub.calls[0]?.body;
    expect(body).toMatchObject({ room: "whiteboard/board:42", identity: "peer-1" });
    // The cutoff is the next second, because LiveKit keeps tokens of the cutoff second itself.
    const cutoff = Number(body?.revokeTokenTs);
    expect(cutoff).toBeGreaterThanOrEqual(before + 1);
    expect(cutoff).toBeLessThanOrEqual(after + 1);
  });

  it("removes a participant by the ids of a webhook", async () => {
    await audio.removeById("whiteboard", "board-1", "peer-9");
    expect(stub.calls[0]?.body).toMatchObject({ room: "whiteboard/board-1", identity: "peer-9" });
  });

  it("counts a peer that is not there as removed", async () => {
    stub.replies.set("RemoveParticipant", NOT_THERE);
    await expect(audio.remove(app, "board-1", "peer-1")).resolves.toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    ["an outage", { status: 500, body: JSON.stringify({ code: "internal", msg: "no" }) }, 500],
    // A wrong address also answers 404, and that removes nobody.
    ["a 404 from something else", { status: 404, body: "nothing here", type: "text/plain" }, 404],
    ["not_found with another status", { ...NOT_THERE, status: 400 }, 400],
  ])("reports a removal that failed through %s", async (_name, reply, status) => {
    stub.replies.set("RemoveParticipant", reply);
    expect(await refusal(audio.remove(app, "board-1", "peer-1"))).toEqual({ status: 503, code: "audio-unavailable" });
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      { app: "whiteboard", space: "board-1", peerId: "peer-1", status },
      "audio peer not removed",
    );
  });

  it("gives up on a removal that never answers", async () => {
    stub.replies.set("RemoveParticipant", "hang");
    const quick = open({ timeoutMs: 100 });
    expect(await refusal(quick.removeById("whiteboard", "board-1", "peer-1"))).toEqual({
      status: 503,
      code: "audio-unavailable",
    });
  });

  it("gives a removed peer a token that is newer than the cutoff", async () => {
    await audio.remove(app, "board-1", "peer-1");
    const cutoff = Number(stub.calls[0]?.body.revokeTokenTs);
    const claims = decodeJwt<VideoClaims>(await audio.token(app, "board-1", "peer-1"));
    expect(claims.nbf).toBeGreaterThanOrEqual(cutoff);
    expect(claims.nbf * 1000).toBeLessThanOrEqual(Date.now());
  });

  it("holds each removed peer back to its own cutoff when others follow", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-01-01T00:00:00.900Z") });
    try {
      await audio.remove(app, "board-1", "peer-1");
      await audio.remove(app, "board-1", "peer-2");
      const token = audio.token(app, "board-1", "peer-1");
      const late = new Promise((resolve) => setTimeout(resolve, 50, "late"));
      expect(await Promise.race([token, late])).toBe("late");
      // A third removal after the cutoff forgets the old entries, and the token arrives.
      vi.setSystemTime(new Date("2026-01-01T00:00:01.000Z"));
      await audio.remove(app, "board-1", "peer-3");
      expect(decodeJwt<VideoClaims>(await token).nbf * 1000).toBe(Date.parse("2026-01-01T00:00:01Z"));
    } finally {
      vi.useRealTimers();
    }
  });

  it("holds back only the peer that it removed", async () => {
    // The clock stands early in a second, so a wrong wait would be long.
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-01-01T00:00:00.001Z") });
    try {
      await audio.remove(app, "board-1", "peer-1");
      const others = Promise.all([
        audio.token(app, "board-1", "peer-2"),
        audio.token(app, "board-2", "peer-1"),
        audio.token({ ...app, id: "other" }, "board-1", "peer-1"),
      ]);
      const late = new Promise((resolve) => setTimeout(resolve, 500, "late"));
      expect(await Promise.race([others, late])).toHaveLength(3);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("req-004-space-audio: participants", () => {
  const json = (body: unknown) => ({ status: 200, body: JSON.stringify(body) });
  const down = { status: 503, body: JSON.stringify({ code: "unavailable", msg: "private words" }) };

  it("lists the peers of the named apps only", async () => {
    stub.replies.set("ListRooms", json({ rooms: ["whiteboard/a:1", "whiteboard/b", "foreign/a", "no-slash", "whiteboard/a/b", "whiteboard/"].map((name) => ({ name })) }));
    stub.replies.set("ListParticipants", json({ participants: [{ identity: "peer-1", tracks: [{ sid: "a" }, { sid: "b" }, { sid: "c" }] }, { identity: "peer-2" }] }));
    expect(await audio.participants(["whiteboard", "other"])).toEqual(
      ["a:1", "b"].flatMap((space) => [["peer-1", 3] as const, ["peer-2", 0] as const].map(([peerId, tracks]) => ({ appId: "whiteboard", space, peerId, tracks }))),
    );
    const asked = stub.calls.filter(({ method }) => method === "ListParticipants").map(({ body }) => body.room);
    expect(asked).toEqual(["whiteboard/a:1", "whiteboard/b"]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("refuses when the rooms can't be listed", async () => {
    stub.replies.set("ListRooms", down);
    expect(await refusal(audio.participants(["whiteboard"]))).toEqual({ status: 503, code: "audio-unavailable" });
    expect(warn).toHaveBeenCalledExactlyOnceWith({ status: 503 }, "audio rooms not listed");
  });

  it("leaves out a room that fails, and stops once the server fails again and again", async () => {
    const names = Array.from({ length: 40 }, (_, index) => ({ name: `whiteboard/${index}` }));
    stub.replies.set("ListRooms", json({ rooms: names }));
    stub.replies.set("ListParticipants", down);
    expect(await audio.participants(["whiteboard"])).toEqual([]);
    const asked = stub.calls.filter(({ method }) => method === "ListParticipants").length;
    expect(asked).toBeGreaterThanOrEqual(3);
    // Eight calls run at once, so a few more may be on their way at the third failure.
    expect(asked).toBeLessThanOrEqual(11);
    expect(warn).toHaveBeenCalledWith({ app: "whiteboard", space: "0", status: 503 }, "audio peers not listed");
  });
});

describe("req-004-space-audio: webhooks", () => {
  const body = (event: string, room = "whiteboard/board:42", identity = "peer-1") =>
    JSON.stringify({ event, room: { name: room }, participant: { identity }, id: "EV_1", createdAt: "1700000000" });

  async function sign(raw: string, options: { key?: string; signer?: string; ttl?: string } = {}): Promise<string> {
    const token = new AccessToken(options.key ?? apiKey, options.signer ?? apiSecret, { ttl: options.ttl ?? "5m" });
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    token.sha256 = Buffer.from(hash).toString("base64");
    return token.toJwt();
  }

  const unauthorised = { status: 401, code: "unauthorised" };

  it("names the newcomer", async () => {
    const raw = body("participant_joined");
    expect(await audio.joined(raw, await sign(raw))).toEqual({
      appId: "whiteboard",
      space: "board:42",
      peerId: "peer-1",
    });
  });

  it.each(["participant_left", "room_started", "track_published"])("ignores %s", async (event) => {
    const raw = body(event);
    expect(await audio.joined(raw, await sign(raw))).toBeUndefined();
  });

  it.each(["no-slash", "/board-1", "whiteboard/", "whiteboard/a/b", ""])("ignores the room %j, which is not ours", async (room) => {
    const raw = body("participant_joined", room);
    expect(await audio.joined(raw, await sign(raw))).toBeUndefined();
  });

  it("ignores a join with no participant or no room", async () => {
    for (const event of [
      { event: "participant_joined", room: { name: "whiteboard/a" } },
      { event: "participant_joined", participant: { identity: "peer-1" } },
      { event: "participant_joined", room: { name: "whiteboard/a" }, participant: { identity: "" } },
    ]) {
      const raw = JSON.stringify(event);
      expect(await audio.joined(raw, await sign(raw))).toBeUndefined();
    }
  });

  it("refuses a call with no signature", async () => {
    const raw = body("participant_joined");
    expect(await refusal(audio.joined(raw, undefined))).toEqual(unauthorised);
    expect(await refusal(audio.joined(raw, ""))).toEqual(unauthorised);
    expect(await refusal(audio.joined(raw, "nonsense"))).toEqual(unauthorised);
  });

  it("refuses a changed body", async () => {
    const raw = body("participant_joined");
    expect(await refusal(audio.joined(raw.replace("peer-1", "peer-2"), await sign(raw)))).toEqual(unauthorised);
  });

  it("refuses another secret, another key name, and an old signature", async () => {
    const raw = body("participant_joined");
    const signer = randomBytes(32).toString("hex");
    expect(await refusal(audio.joined(raw, await sign(raw, { signer })))).toEqual(unauthorised);
    expect(await refusal(audio.joined(raw, await sign(raw, { key: "other" })))).toEqual(unauthorised);
    expect(await refusal(audio.joined(raw, await sign(raw, { ttl: "-1m" })))).toEqual(unauthorised);
  });

  it("refuses a peer's own audio token as a signature", async () => {
    const token = await audio.token(app, "board-1", "peer-1");
    expect(await refusal(audio.joined(body("participant_joined"), token))).toEqual(unauthorised);
  });

  it("refuses a signed body that is no event", async () => {
    expect(await refusal(audio.joined("not json", await sign("not json")))).toEqual(unauthorised);
  });
});
