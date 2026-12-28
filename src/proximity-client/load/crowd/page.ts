import type { Room } from "livekit-client";
import { joinSpace, type Chat, type Point } from "../../src/index.ts";
import type { PersonReading, VoiceReading } from "../readings.ts";

export interface EnterOptions {
  url: string;
  space: string;
  token: string;
  home: Point;
}

export interface PageReading {
  people: Record<string, PersonReading>;
  /** The longest delay of a timer since the last reading, in milliseconds. */
  lag: number;
  /** The lengths of the long tasks since the last reading, in milliseconds. */
  longTasks: number[];
}

/** The times at which the set of voices changed, and its size after each change. */
export type HearingLog = [at: number, voices: number][];

export interface Crowd {
  enter(name: string, options: EnterOptions): Promise<void>;
  /** Joins voice, and gives the milliseconds to the first sound and to the sound of this many voices. */
  talk(name: string, voices: number): Promise<{ first: number; all: number }>;
  move(): void;
  read(): Promise<PageReading>;
  leave(name: string): Promise<number>;
  hearing(name: string): HearingLog;
}

declare global {
  interface Window {
    crowd: Crowd;
  }
}

/** The parts of the SDK and of LiveKit that hold the connections. Neither has a public way to them. */
interface Inside {
  session: { stay: { link: { room: Room | null } | null } | null };
}
interface Transports {
  engine: { pcManager?: Record<"publisher" | "subscriber", { getStats(): Promise<RTCStatsReport> } | undefined> };
}

const MOVE_MS = 50;
const LONGEST_WAIT_MS = 20_000;
const plain = new URLSearchParams(location.search).has("plain");

// Chromium opens at most 16 microphones in one browser, so a page opens one, and each person gets a copy.
const openMicrophone = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
let microphone: Promise<MediaStream> | undefined;
navigator.mediaDevices.getUserMedia = async (constraints) => (await (microphone ??= openMicrophone(constraints))).clone();

// Twenty listeners on one machine can't each place 19 voices in 3D. These people play each voice without its place,
// and their audio contexts rest.
// An element with sound also makes Chromium count the energy of the voice, which proves that sound arrives.
if (plain) {
  const Native = AudioContext;
  window.AudioContext = class extends Native {
    constructor(options?: AudioContextOptions) {
      super(options);
      void this.suspend();
    }
    override resume(): Promise<void> {
      return Promise.resolve();
    }
  };
  AudioContext.prototype.createMediaStreamSource = function (this: AudioContext) {
    return this.createGain() as unknown as MediaStreamAudioSourceNode;
  };
  Object.defineProperty(HTMLMediaElement.prototype, "muted", { get: () => false, set: () => undefined });
}

interface Visitor {
  chat: Chat;
  home: Point;
  hearing: HearingLog;
}
const visitors = new Map<string, Visitor>();
const visitor = (name: string): Visitor => {
  const found = visitors.get(name);
  if (!found) throw new Error(`${name} is not on this page`);
  return found;
};
const roomOf = (chat: Chat): Room | null => (chat as unknown as Inside).session.stay?.link?.room ?? null;

let lag = 0;
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  lag = Math.max(lag, now - lastTick - 100);
  lastTick = now;
}, 100);
let longTasks: number[] = [];
new PerformanceObserver((list) => longTasks.push(...list.getEntries().map(({ duration }) => duration))).observe({ entryTypes: ["longtask"] });

/** A receiver names its source from the first frame that it plays. This costs far less than its statistics. */
function playing(chat: Chat): number {
  let count = 0;
  for (const { trackPublications } of roomOf(chat)?.remoteParticipants.values() ?? []) {
    for (const { track } of trackPublications.values()) if (track?.receiver?.getSynchronizationSources().length) count++;
  }
  return count;
}

async function readPerson(chat: Chat): Promise<PersonReading> {
  const room = roomOf(chat);
  const reading: PersonReading = { at: Date.now(), bytesIn: 0, bytesOut: 0, voices: [] };
  const peers = new Map<string, string>();
  for (const { identity, trackPublications } of room?.remoteParticipants.values() ?? []) {
    for (const { track } of trackPublications.values()) if (track) peers.set(track.mediaStreamTrack.id, identity);
  }
  const transports = (room as unknown as Transports | null)?.engine.pcManager;
  for (const transport of [transports?.publisher, transports?.subscriber]) {
    const report = await transport?.getStats();
    report?.forEach((entry: { type: string; trackIdentifier: string } & Record<string, number | undefined>) => {
      if (entry.type === "transport") {
        reading.bytesIn += entry.bytesReceived ?? 0;
        reading.bytesOut += entry.bytesSent ?? 0;
      }
      const peerId = entry.type === "inbound-rtp" ? peers.get(entry.trackIdentifier) : undefined;
      if (peerId === undefined) return;
      const voice: VoiceReading = {
        peerId,
        packets: entry.packetsReceived ?? 0,
        lost: entry.packetsLost ?? 0,
        concealed: entry.concealedSamples ?? 0,
        samples: entry.totalSamplesReceived ?? 0,
        energy: entry.totalAudioEnergy ?? 0,
      };
      reading.voices.push(voice);
    });
  }
  return reading;
}

window.crowd = {
  async enter(name, { url, space, token, home }) {
    const chat = await joinSpace({
      url,
      space,
      accessToken: () => token,
      position: home,
      // The fake microphone of every page plays at one time, so echo cancelling would remove it.
      microphone: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const entry: Visitor = { chat, home, hearing: [] };
    chat.on("hearing", (peerIds) => entry.hearing.push([Date.now(), peerIds.length]));
    visitors.set(name, entry);
  },
  async talk(name, voices) {
    const { chat } = visitor(name);
    const start = performance.now();
    await chat.joinVoice();
    let first = NaN;
    for (;;) {
      const count = playing(chat);
      const time = performance.now() - start;
      if (count > 0 && Number.isNaN(first)) first = time;
      if (count >= voices) return { first, all: time };
      if (time > LONGEST_WAIT_MS) return { first: Number.isNaN(first) ? time : first, all: time };
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  },
  move() {
    let angle = 0;
    setInterval(() => {
      angle += 0.05;
      for (const { chat, home } of visitors.values()) chat.move({ x: home.x + 60 * Math.cos(angle), y: home.y + 60 * Math.sin(angle) });
    }, MOVE_MS);
  },
  async read() {
    const people = await Promise.all([...visitors].map(async ([name, { chat }]) => [name, await readPerson(chat)] as const));
    const reading: PageReading = { people: Object.fromEntries(people), lag, longTasks };
    lag = 0;
    longTasks = [];
    return reading;
  },
  async leave(name) {
    const { chat } = visitor(name);
    visitors.delete(name);
    const at = Date.now();
    await chat.leave();
    return at;
  },
  hearing: (name) => visitor(name).hearing,
};
