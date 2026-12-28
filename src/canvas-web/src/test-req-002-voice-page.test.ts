import { colourForUser } from "board-model";
import type { JoinOptions } from "proximity-client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BoardVoice } from "./board-voice.ts";
import { render, resetHooks, type Element } from "./hook-runtime.ts";
import type { Sync, SyncAuth } from "./sync.ts";
import { FakeChat, fakeJoins, person } from "./voice-chat-fake.ts";

vi.mock("react", async () => (await import("./hook-runtime.ts")).fakeReact);
vi.mock("./board-view.ts", () => ({ BoardView: class {} }));

const joined = vi.hoisted((): { joinSpace: (options: JoinOptions) => unknown } => ({ joinSpace: () => undefined }));
vi.mock("proximity-client", async (original) => ({
  ...(await original<typeof import("proximity-client")>()),
  joinSpace: (options: JoinOptions) => joined.joinSpace(options),
}));

/** One board connection, with the events that the server would cause. */
function fakeSync() {
  const authenticated = new Set<() => void>();
  const refused = new Set<() => void>();
  let reason: string | null = null;
  return {
    provider: { awareness: null, on: (_event: string, handler: () => void) => authenticated.add(handler) },
    refusal: {
      reason: () => reason,
      subscribe: (handler: () => void) => {
        refused.add(handler);
        return () => refused.delete(handler);
      },
    },
    destroy: vi.fn(),
    letIn: () => authenticated.forEach((handler) => handler()),
    refuse: (code: string) => {
      reason = code;
      refused.forEach((handler) => handler());
    },
  };
}
const syncs: (ReturnType<typeof fakeSync> & { recovery: { onReset: (pending: unknown[]) => void } })[] = [];
vi.mock("./sync.ts", async (original) => ({
  ...(await original<typeof import("./sync.ts")>()),
  createSync: (_name: string, _auth: unknown, recovery: { onReset: (pending: unknown[]) => void }) => {
    const sync = { ...fakeSync(), recovery };
    syncs.push(sync);
    return sync;
  },
}));

vi.stubEnv("VITE_PROXIMITY_URL", "https://chat.test");
vi.stubEnv("VITE_SYNC_URL", "wss://sync.test");
vi.stubGlobal("location", { origin: "https://board.test", protocol: "https:", hostname: "board.test", search: "", pathname: "/", hash: "#plan" });
vi.stubGlobal("window", new EventTarget());
const { App } = await import("./App.tsx");
const { VoiceBar } = await import("./VoiceBar.tsx");
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

const auth: SyncAuth = { token: () => Promise.resolve("person"), onRefused: () => undefined, subject: "me" };
/** The page has no export for one board, so the test takes the component from the app without sign-in. */
const shell = App() as unknown as NonNullable<Element>;
const boardPage = render(() => (shell.type as () => NonNullable<Element>)()).type as (props: unknown) => unknown;
const props = { boardName: "board:plan", auth, onOpened: vi.fn() };
const page = () => render(() => boardPage(props));

let joins: ReturnType<typeof fakeJoins>["joins"];
beforeEach(() => {
  resetHooks();
  syncs.length = 0;
  const fake = fakeJoins();
  joins = fake.joins;
  joined.joinSpace = fake.joinSpace;
});
afterEach(() => resetHooks());

async function open() {
  page();
  syncs[0]!.letIn();
  const chat = new FakeChat();
  joins[0]!.resolve(chat);
  await settle();
  return chat;
}

describe("req-002-voice-page: the page of a board owns its voice", () => {
  it("AC-2: joins the space once the server let the person in, and not before", () => {
    page();
    expect(joins).toHaveLength(0);
    syncs[0]!.letIn();
    expect(joins).toHaveLength(1);
    expect(joins[0]!.options).toMatchObject({ url: "https://chat.test", space: "board:plan", accessToken: auth.token, debug: true });
    expect(props.onOpened).toHaveBeenCalledWith("board:plan");
  });

  it("AC-1: a history reset builds a new board and keeps the call", async () => {
    const chat = await open();
    syncs[0]!.recovery.onReset([]);
    page();
    expect(syncs).toHaveLength(2);
    expect(syncs[0]!.destroy).toHaveBeenCalled();
    syncs[1]!.letIn();
    expect(joins).toHaveLength(1);
    expect(chat.calls).not.toContain("leave");
  });

  it("AC-1: a person whom the server keeps off the board leaves the space", async () => {
    const chat = await open();
    syncs[0]!.refuse("auth-unavailable");
    expect(chat.calls).not.toContain("leave");
    syncs[0]!.refuse("not-a-member");
    expect(chat.calls).toContain("leave");
  });

  it("AC-1: a closed page leaves the space and takes its test hook away", async () => {
    const chat = await open();
    expect(window.__voice?.peerId()).toBe("peer-me");
    expect(window.__voice?.people()).toBe(chat.people);
    expect(window.__voice?.status()).toBe("off");
    resetHooks();
    expect(chat.calls).toContain("leave");
    expect(window.__voice).toBeUndefined();
  });
});

describe("req-003-no-test-hooks: the voice hook", () => {
  it("AC-3: a page without sign-in has none", () => {
    render(() => boardPage({ boardName: "board:plan" }));
    syncs[0]!.letIn();
    expect(joins).toHaveLength(0);
    expect(window.__voice).toBeUndefined();
  });
});

describe("req-002-voice-page: the voice bar", () => {
  it("AC-2: a cursor that moves keeps the same list, and one that leaves marks the person", async () => {
    const { joins: own, joinSpace } = fakeJoins();
    const options = { accessToken: () => "person", ticket: () => "one-time", userId: "me" };
    const voice = new BoardVoice({ url: "https://chat.test", space: "board:plan", auth: options, debug: false }, { joinSpace, random: () => 1 });
    voice.connect();
    const chat = new FakeChat();
    own[0]!.resolve(chat);
    await settle();
    const states = new Map<number, unknown>();
    const cursor = (value: { x: number; y: number } | null) => states.set(2, { user: { id: "ada", name: "Ada", colour: colourForUser("ada") }, cursor: value });
    const awareness = { getStates: () => states } as unknown as Sync["provider"]["awareness"];
    chat.setPeople(person("ada", { name: "Ada", voice: "live" }));
    const roster = () => (render(() => VoiceBar({ voice, awareness })) as unknown as NonNullable<Element>).props["roster"];
    cursor({ x: 1, y: 1 });
    const before = roster();
    expect(before).toEqual([{ userId: "ada", name: "Ada", muted: false, onBoard: true }]);
    cursor({ x: 2, y: 2 });
    expect(roster()).toBe(before);
    cursor(null);
    expect(roster()).toEqual([{ userId: "ada", name: "Ada", muted: false, onBoard: false }]);
  });
});
