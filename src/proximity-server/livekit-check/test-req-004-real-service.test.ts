import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openVoices, type Voices } from "./browser.ts";
import { type LiveKit, startLiveKit } from "./livekit.ts";
import { type Service, startService } from "./service.ts";

let live: LiveKit;
let voices: Voices;
let service: Service;
let closeBrowser = () => Promise.resolve();

beforeAll(async () => {
  live = await startLiveKit();
  const opened = await openVoices();
  voices = opened.voices;
  closeBrowser = opened.close;
  service = await startService(live, { sweepMs: 500 });
});

afterAll(async () => {
  await service?.stop();
  await closeBrowser();
  await live?.stop();
});

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
type Client = Awaited<ReturnType<Service["enter"]>>;

/** Takes the next audio frame, and joins LiveKit with it. */
async function joinAudio(client: Client, space: string): Promise<string> {
  const { url, token } = await client.next("audio");
  expect(await voices.join(client.peerId, url, token, true)).toEqual({ room: `board/${space}`, identity: client.peerId });
  return token;
}

async function untilHeard(me: string, other: string): Promise<void> {
  const listen = async () => {
    await voices.ask(me, other);
    return (await voices.heard(me, other)).energy > 0;
  };
  await expect.poll(listen, { timeout: 10_000 }).toBe(true);
}

describe("req-004-space-audio: the whole service on a real LiveKit server", () => {
  it("carries a voice, and keeps both people through the webhooks and sweeps", async () => {
    const ann = await service.enter("ann", "talk");
    const bob = await service.enter("bob", "talk");
    ann.send({ type: "voice", state: "live" });
    bob.send({ type: "voice", state: "muted" });
    await joinAudio(ann, "talk");
    await joinAudio(bob, "talk");
    await untilHeard(bob.peerId, ann.peerId);
    await pause(1200);
    expect([await voices.ended(ann.peerId), await voices.ended(bob.peerId)]).toEqual([null, null]);
  });

  it("lets a person back at once after quick toggles", async () => {
    const ann = await service.enter("ann", "toggle");
    ann.send({ type: "voice", state: "live" });
    const first = await joinAudio(ann, "toggle");
    const start = performance.now();
    for (let count = 0; count < 5; count++) {
      ann.send({ type: "voice", state: "off" });
      ann.send({ type: "voice", state: "live" });
    }
    const second = await joinAudio(ann, "toggle");
    // One removal revokes tokens for up to a second, and the toggles must not add up.
    expect(performance.now() - start).toBeLessThan(3000);
    await pause(1200);
    expect(await voices.ended(ann.peerId)).toBeNull();
    expect(ann.all("audio")).toHaveLength(2);
    expect(await voices.join("copy", live.publicUrl, first, false)).toEqual({ refused: "NotAllowed" });
    expect(second).not.toBe(first);
  });

  it("removes a person from the space and the audio", async () => {
    const ann = await service.enter("ann", "removal");
    ann.send({ type: "voice", state: "live" });
    const token = await joinAudio(ann, "removal");
    expect(await service.remove("ann", "removal")).toBe(204);
    expect(await ann.closed).toEqual({ code: 4403, reason: "removed" });
    await expect.poll(() => voices.ended(ann.peerId)).toBe("PARTICIPANT_REMOVED");
    expect(await voices.join("copy", live.publicUrl, token, false)).toEqual({ refused: "NotAllowed" });
  });

  it("ends the voice of a person who publishes more than two tracks", async () => {
    const ann = await service.enter("ann", "tracks");
    const bob = await service.enter("bob", "tracks");
    for (const client of [ann, bob]) {
      client.send({ type: "voice", state: "live" });
      await joinAudio(client, "tracks");
    }
    expect(await voices.publishMore(bob.peerId, 1)).toBe(2);
    expect(await voices.publishMore(ann.peerId, 2)).toBe(3);
    await expect.poll(() => voices.ended(ann.peerId), { timeout: 5000 }).toBe("PARTICIPANT_REMOVED");
    await expect.poll(() => bob.all("changed").some(({ person }) => person.peerId === ann.peerId && person.voice === "off")).toBe(true);
    await pause(1200);
    expect(await voices.ended(bob.peerId)).toBeNull();
  });

  it("removes a person after an outage that outlasts the quick tries", async () => {
    const ann = await service.enter("ann", "outage");
    ann.send({ type: "voice", state: "live" });
    await joinAudio(ann, "outage");
    service.setOutage(true);
    expect(await service.remove("ann", "outage")).toBe(204);
    const gaveUp = () => service.logs.some((line) => line.includes("audio-remove-gave-up") && line.includes(ann.peerId));
    await expect.poll(gaveUp, { timeout: 20_000 }).toBe(true);
    expect(await voices.ended(ann.peerId)).toBeNull();
    service.setOutage(false);
    await expect.poll(() => voices.ended(ann.peerId), { timeout: 5000 }).toBe("PARTICIPANT_REMOVED");
  });

  it("gives voice soon after an outage that refused it", async () => {
    const ann = await service.enter("ann", "refused");
    service.setOutage(true);
    ann.send({ type: "voice", state: "live" });
    expect((await ann.next("refused")).code).toBe("audio-unavailable");
    service.setOutage(false);
    const start = performance.now();
    ann.send({ type: "voice", state: "live" });
    await joinAudio(ann, "refused");
    expect(performance.now() - start).toBeLessThan(2000);
  });
});
