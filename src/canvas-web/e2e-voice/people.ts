import type { Browser, Page } from "@playwright/test";
import { expect, test as base } from "../e2e/boards.ts";
import { clearPageLog, pageLog, recordPages } from "./page-log.ts";
import { CLIENT, startStack, type Stack } from "./stack.ts";

export { expect };

/** The parts of the page's test hooks that these specs read. */
type Point = { x: number; y: number; z: number };
export type Levels = { left: number; right: number; total: number };
export type Targets = { listener: Point; voices: ({ peerId: string; gain: number } & Point)[] };
export type Stats = { peerId: string; bytesReceived: number; audioEnergy: number };
export type SpacePerson = { peerId: string; userId: string; name: string; voice: "off" | "muted" | "live" };
export type Camera = { x: number; y: number; zoom: number };
export interface VoiceHook {
  status: () => string;
  muted: () => boolean;
  peerId: () => string | undefined;
  people: () => SpacePerson[];
  hearing: () => string[];
  levels: () => Levels;
  targets: () => Targets;
  stats: () => Promise<Stats[]>;
}
export type Hooks = {
  __voice: VoiceHook;
  __board: { camera: () => Camera; remoteCursors: () => { name: string; voice: string }[] };
};

/** A board of one test. The first person owns it, and invites each other one. */
export interface Board {
  id: string;
  stack: Stack;
  owner?: string;
  members: Set<string>;
}

export const test = base.extend<{ board: Board; diagnosis: void }, { stack: Stack }>({
  stack: [
    async ({ browserName }, provide) => {
      const stack = await startStack(browserName);
      await provide(stack);
      await stack.stop();
    },
    { scope: "worker", timeout: 90_000 },
  ],
  board: async ({ stack }, provide) => {
    await provide({ id: `voice-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`, stack, members: new Set() });
  },
  // A failure in another engine often happens in CI alone, so the report must hold what every part said.
  diagnosis: [
    async ({ stack, browser }, provide, info) => {
      clearPageLog();
      browser.on("context", recordPages);
      await provide();
      browser.off("context", recordPages);
      if (info.status !== info.expectedStatus) console.log(`${pageLog()}\n${stack.output()}`);
    },
    { auto: true },
  ],
});

/** The id of a person on this board. Each board has its own people, since sync-server limits the tickets of each person. */
export const userId = (board: Board, name: string): string => `user-${name.toLowerCase()}-${board.id}`;

/** Calls the board API of sync-server as this person. */
export async function api(board: Board, name: string, method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = { Authorization: `Bearer ${await board.stack.token(userId(board, name), `${name} Tester`)}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  return fetch(`${board.stack.sync}/api/v1/boards/${board.id}/${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
}

/** Makes the person a member. The owner of the board must have opened it. */
export async function invite(board: Board, name: string): Promise<void> {
  if (!board.owner) throw new Error("no one has opened the board yet");
  const made = await api(board, board.owner, "POST", "invites");
  expect(made.status).toBe(201);
  const { code } = (await made.json()) as { code: string };
  expect((await api(board, name, "POST", "members", { invite: code })).status).toBe(200);
  board.members.add(name);
}

export interface OpenOptions {
  /** The address of the page. Default: the dev server. */
  address?: string;
  /** Runs in the page before its own scripts. */
  before?: (page: Page) => Promise<unknown>;
  /** Opens a second tab of the same browser profile. */
  beside?: Page;
}

/** Opens the board as a signed-in person, in a browser profile of their own. */
export async function open(browser: Browser, board: Board, name: string, { address = board.stack.page, before, beside }: OpenOptions = {}): Promise<Page> {
  if (board.owner && !board.members.has(name)) await invite(board, name);
  const context = beside?.context() ?? (await browser.newContext());
  const page = await context.newPage();
  const { stack } = board;
  const session = {
    access_token: await stack.token(userId(board, name), `${name} Tester`),
    token_type: "Bearer",
    scope: "openid profile",
    profile: { sub: userId(board, name), name: `${name} Tester`, iss: stack.issuer, aud: CLIENT, exp: 0, iat: 0 },
    expires_at: Math.floor(Date.now() / 1000) + 3600,
  };
  // The page reads its session from this entry of oidc-client-ts, so the tests need no sign-in form (ADR-0103).
  await page.addInitScript(
    ([key, value]) => {
      // Frames of other origins may refuse storage, and they need no session.
      if (window === window.top) sessionStorage.setItem(key, value);
    },
    [`oidc.user:${stack.issuer}:${CLIENT}`, JSON.stringify(session)] as const,
  );
  // Every page of one browser shares the fake microphone. Echo cancellation would remove each voice as an echo of the own one.
  // Gain control and noise suppression adapt to the repeating file, and drift the level between measurements.
  await page.addInitScript(() => {
    // On the prototype, since WebKit can drop a change to `navigator.mediaDevices` itself.
    const devices = MediaDevices.prototype;
    // `call` below binds it to the real object.
    // eslint-disable-next-line @typescript-eslint/unbound-method
    const original = devices.getUserMedia;
    const plain = { echoCancellation: false, autoGainControl: false, noiseSuppression: false };
    devices.getUserMedia = function (constraints) {
      const audio = typeof constraints?.audio === "object" ? constraints.audio : {};
      return original.call(this, { ...constraints, audio: { ...audio, ...plain } });
    };
  });
  await before?.(page);
  await page.goto(`${address}/#${board.id}`);
  // Several WebGL pages start one after another, and a CI runner draws them in software.
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  // The button needs the space, which the page joins once sync-server let the person in.
  await expect(page.getByTestId("voice-join")).toBeEnabled({ timeout: 10_000 });
  board.owner ??= name;
  board.members.add(name);
  return page;
}

/** Joins voice without moving the pointer, so the cursor stays where the test put it. */
export async function joinVoice(page: Page): Promise<void> {
  await page.getByTestId("voice-join").dispatchEvent("click");
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 10_000 });
}

export const stats = (page: Page): Promise<Stats[]> => page.evaluate(() => (window as unknown as Hooks).__voice.stats());
export const targets = (page: Page): Promise<Targets> => page.evaluate(() => (window as unknown as Hooks).__voice.targets());
export const camera = (page: Page): Promise<Camera> => page.evaluate(() => (window as unknown as Hooks).__board.camera());
export const peerId = (page: Page): Promise<string | undefined> => page.evaluate(() => (window as unknown as Hooks).__voice.peerId());
export const people = (page: Page): Promise<SpacePerson[]> => page.evaluate(() => (window as unknown as Hooks).__voice.people());

/** The peers whose audio arrives, in order. */
export async function heard(page: Page): Promise<string[]> {
  return (await stats(page)).filter(({ bytesReceived }) => bytesReceived > 0).map((entry) => entry.peerId).sort();
}

/** The mean output power over a window, in dB. The ears cover 2 to 8 kHz, where the head shadows sound. */
export async function levels(page: Page, ms = 1500): Promise<Levels> {
  return page.evaluate(async (windowMs) => {
    const hook = (window as unknown as Hooks).__voice;
    const sum = { left: 0, right: 0, total: 0 };
    let count = 0;
    const until = performance.now() + windowMs;
    while (performance.now() < until) {
      const now = hook.levels();
      for (const key of ["left", "right", "total"] as const) sum[key] += 10 ** (now[key] / 10);
      count++;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    const db = (power: number) => 10 * Math.log10(power / count);
    return { left: db(sum.left), right: db(sum.right), total: db(sum.total) };
  }, ms);
}
