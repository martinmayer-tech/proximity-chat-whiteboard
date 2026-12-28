import { vi } from "vitest";
import { join, type BrowserParts, type Chat, type JoinOptions } from "../src/chat.ts";
import { FakeAudioElement, FakeContext, FakeStream, FakeTrack } from "./fake-audio.ts";
import { fakeLiveKit, FakeRoom } from "./fake-livekit.ts";
import { FakeSocket, settle, welcome } from "./fake-socket.ts";

/** A page with fakes for the browser and the service. */
export function createPage(options: Partial<JoinOptions> = {}) {
  FakeRoom.all = [];
  FakeRoom.onConnect = () => Promise.resolve();
  vi.stubGlobal("MediaStream", FakeStream);
  const sockets: FakeSocket[] = [];
  const contexts: FakeContext[] = [];
  const mics: FakeTrack[] = [];
  const events = new EventTarget();
  const getUserMedia = vi.fn<(constraints: MediaStreamConstraints) => Promise<unknown>>(() => {
    const mic = new FakeTrack();
    mics.push(mic);
    return Promise.resolve(new FakeStream([mic]));
  });
  const loadLiveKit = vi.fn((): Promise<unknown> => Promise.resolve(fakeLiveKit));
  const accessToken = vi.fn((): string | Promise<string> => "first");
  const parts = {
    createSocket: (address: string) => {
      const socket = new FakeSocket(address);
      sockets.push(socket);
      return socket;
    },
    page: events,
    loadLiveKit,
    getUserMedia,
    createContext: () => {
      const context = new FakeContext();
      contexts.push(context);
      return context;
    },
    createAudio: () => new FakeAudioElement(),
  };
  const start = (): Promise<Chat> =>
    join({ url: "https://chat.example.com", space: "floor-2", accessToken, ...options }, parts as unknown as BrowserParts);
  const page = {
    sockets,
    contexts,
    mics,
    events,
    getUserMedia,
    loadLiveKit,
    accessToken,
    livekit: fakeLiveKit,
    parts,
    start,
    get socket(): FakeSocket {
      return sockets.at(-1)!;
    },
    /** Joins the space. */
    async enter(frame = welcome()): Promise<Chat> {
      const joining = start();
      await settle();
      page.socket.open();
      page.socket.serve(frame);
      return joining;
    },
    /** The service answers the newest socket after a drop. */
    async reenter(frame = welcome({ peerId: "me-2" })): Promise<void> {
      await settle();
      page.socket.open();
      page.socket.serve(frame);
      await settle();
    },
    /** Joins voice, and plays the service's part of it. */
    async talk(chat: Chat, muted = false): Promise<FakeRoom> {
      const joined = chat.joinVoice({ muted });
      await settle();
      page.socket.serve({ type: "audio", url: "wss://media.example.com", token: "audio-1" });
      await joined;
      return FakeRoom.last;
    },
  };
  return page;
}

/** Collects every value of one event. */
export function collect<T>(subscribe: (handler: (value: T) => void) => unknown): T[] {
  const values: T[] = [];
  subscribe((value) => values.push(value));
  return values;
}

/** Waits for a promise to fail, and gives its code. */
export async function codeOf(promise: Promise<unknown>): Promise<unknown> {
  return promise.then(
    () => "no error",
    (error: { code?: unknown }) => error.code ?? error,
  );
}
