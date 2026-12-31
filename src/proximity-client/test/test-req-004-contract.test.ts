import { readFileSync } from "node:fs";
import { CONTRACT_VERSION } from "proximity-model";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { recordedSurface, sdkSurface, surfaceText } from "../scripts/sdk-surface.ts";
import { ChatError } from "../src/errors.ts";
import { isForeignWelcome, parseServerFrame } from "../src/frames.ts";
import { person, welcome } from "./fake-socket.ts";
import { createPage } from "./harness.ts";

const codeOf = (promise: Promise<unknown>) => promise.then(() => "none", (error: unknown) => (error as ChatError).code);
/** A welcome of a later service, whose fields this SDK can't read. */
const later = JSON.stringify({ type: "welcome", contract: "2.0.0", everything: "else is new" });

// Stryker rewrites the source, so the tests that read it skip under mutation runs (ADR-0082).
describe.skipIf(process.env.STRYKER_MUTATOR_WORKER !== undefined)("0000128 req-002: the recorded types of the SDK", () => {
  it("contract/sdk.json matches the source. If not, run pnpm --filter proximity-client run sdk-surface", { timeout: 60_000 }, () => {
    expect(surfaceText()).toBe(recordedSurface());
  });

  it("each type that the record names is in the record, or belongs to the browser", { timeout: 60_000 }, () => {
    const browser = ["AbortSignal", "MediaTrackConstraints", "Promise", "E"];
    const surface = sdkSurface();
    const text = JSON.stringify(surface, (key, value: unknown) => (key === "choices" ? undefined : value));
    const named = [...text.matchAll(/"type":"((?:[^"\\]|\\.)*)"/g)].flatMap(([, type = ""]) => type.replace(/\\"[^"]*\\"/g, "").match(/\b[A-Z]\w*/g) ?? []);
    expect(named).toContain("Point");
    for (const name of new Set(named)) expect([...Object.keys(surface), ...browser], name).toContain(name);
  });
});

describe("0000128 req-004: a service with another major version", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("tells a welcome of another major version from every other frame", () => {
    expect(isForeignWelcome(later)).toBe(true);
    expect(isForeignWelcome(JSON.stringify({ type: "welcome", contract: "next" }))).toBe(true);
    for (const contract of [undefined, CONTRACT_VERSION, "1.99.3", 2]) expect(isForeignWelcome(JSON.stringify({ type: "welcome", contract }))).toBe(false);
    for (const other of [JSON.stringify({ type: "joined", contract: "2.0.0" }), "null", "{", 7]) expect(isForeignWelcome(other)).toBe(false);
  });

  it("reads the version, and also a welcome without one", () => {
    expect(parseServerFrame(JSON.stringify(welcome({ contract: "1.2.0" })))).toEqual(welcome({ contract: "1.2.0" }));
    expect(parseServerFrame(JSON.stringify({ ...welcome(), contract: 7 }))).toEqual(welcome());
  });

  it("rejects the first join with contract-mismatch, and does not try again", async () => {
    const page = createPage();
    const code = codeOf(page.start());
    await vi.advanceTimersByTimeAsync(0);
    page.socket.open();
    page.socket.raw(later);
    expect(await code).toBe("contract-mismatch");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(page.sockets).toHaveLength(1);
    expect(page.socket.closed).toBe(1000);
  });

  it("ends a visit when the service comes back with another major version", async () => {
    const page = createPage();
    const chat = await page.enter();
    const errors: string[] = [];
    chat.on("error", (error) => errors.push(error.code));
    page.socket.drop(1012, "restart");
    await vi.advanceTimersByTimeAsync(5000);
    expect(page.sockets).toHaveLength(2);
    page.socket.open();
    page.socket.raw(later);
    expect(chat.status).toBe("closed");
    expect(errors).toEqual(["contract-mismatch"]);
  });
});

describe("0000128 req-001: the guarantees of the SDK", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("visit-end: the status changes first, and the reason follows", async () => {
    expect(readFileSync(new URL("../../../contract/guarantees.yaml", import.meta.url), "utf8")).toContain("\nvisit-end: ");
    const page = createPage();
    const chat = await page.enter();
    const heard: string[] = [];
    chat.on("error", (error) => heard.push(`${error.code} while ${chat.status}`));
    chat.on("status", (status) => heard.push(status));
    page.socket.drop(4403, "removed");
    expect(heard).toEqual(["closed", "removed while closed"]);
  });

  it("speaking: only this person and the voices that play, none after a mute, and none after a gap", async () => {
    expect(readFileSync(new URL("../../../contract/guarantees.yaml", import.meta.url), "utf8")).toContain("\nspeaking: ");
    const page = createPage({ position: { x: 0, y: 0 } });
    const chat = await page.enter(welcome({ people: [person("me", 0, { userId: "user-me", voice: "off" }), person("b", 10), person("far", 5000)] }));
    const room = await page.talk(chat);
    room.peer("b");
    room.deliver("b");
    room.talk({ me: true, b: true, far: true });
    expect(chat.speaking).toEqual(["b", "me"]);
    for (const meter of page.contexts[0]!.of("analyser")) meter.wave = 1;
    expect(["b", "me", "far"].map((peerId) => chat.level(peerId))).toEqual([1, 1, 0]);
    chat.mute();
    expect(chat.speaking).toEqual(["b"]);
    page.socket.drop(1006);
    expect(chat.speaking).toEqual([]);
  });

  it("facing: it changes how loud a voice is, and never who hears whom", async () => {
    expect(readFileSync(new URL("../../../contract/guarantees.yaml", import.meta.url), "utf8")).toContain("\nfacing: ");
    const page = createPage({ position: { x: 0, y: 0 }, debug: true });
    const chat = await page.enter(welcome({ people: [person("me", 0, { userId: "user-me", voice: "off" }), person("b", 10, { facing: 270 })] }));
    const room = await page.talk(chat);
    room.peer("b");
    room.deliver("b");
    await vi.advanceTimersByTimeAsync(200);
    const gain = () => chat.debug!.targets().voices[0]!.gain;
    expect(gain()).toBeCloseTo(1);
    const { allowlists } = room;
    const before = allowlists.length;
    page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x: 10, y: 0 }, facing: 90 }] });
    chat.face(180);
    await vi.advanceTimersByTimeAsync(200);
    expect(gain()).toBeGreaterThan(0.5);
    expect(gain()).toBeLessThan(0.8);
    expect(chat.hearing).toEqual(["b"]);
    expect(allowlists).toHaveLength(before);
  });
});
