import type { LocalAudioTrack, RemoteTrackPublication, Room } from "livekit-client";
import type { ClientFrame, Distances, Person, RefusedCode } from "proximity-model";
import { ChatError } from "./errors.ts";
import { chooseHearing } from "./hearing.ts";
import type { SpatialGraph } from "./spatial.ts";
import { backoff } from "./timing.ts";

type LiveKit = Pick<typeof import("livekit-client"), "Room" | "LocalAudioTrack" | "AudioPresets" | "RoomEvent" | "DisconnectReason" | "Track">;

/** The service answers a request for audio well within this. */
const AUDIO_TIMEOUT_MS = 10_000;
/** The service counts changes of voice over 10 seconds. After a refusal, the page sends its state again this much later. */
const REPEAT_MS = 3000;
/** After a removal from the audio, the socket has this long to close. If it stays, the removal was about voice alone. */
const REMOVAL_GRACE_MS = 2000;

export interface VoiceInfo {
  /** `reconnecting` means that the person is in voice, but the audio is away for a moment. */
  status: "off" | "joining" | "on" | "reconnecting";
  muted: boolean;
  /** Whether the service has audio at all. */
  available: boolean;
}

export interface VoiceStats {
  peerId: string;
  bytesReceived: number;
  /**
   * The energy that the media element has played so far, as the browser reports it.
   * Chromium counts none here, because the element is muted and the sound goes through Web Audio. Use `bytesReceived` there.
   */
  audioEnergy: number;
}

export interface VoiceParts {
  /** Runs on the first voice join only, so a page without voice never fetches LiveKit. */
  loadLiveKit: () => Promise<LiveKit>;
  getUserMedia: (constraints: MediaStreamConstraints) => Promise<MediaStream>;
  createGraph: () => SpatialGraph;
}

/** What voice needs from the rest of the chat. */
export interface VoiceHost {
  send(frame: ClientFrame): boolean;
  connected(): boolean;
  space(): { me: Person; people: readonly Person[]; distances: Distances; nearest: number };
  changed(info: VoiceInfo): void;
  hearing(peerIds: string[]): void;
  speaking(peerIds: string[]): void;
  problem(error: ChatError): void;
}

/** One connection to LiveKit. */
interface Link {
  room: Room | null;
  track: LocalAudioTrack | null;
  /** True once the room takes requests. */
  ready: boolean;
  allowed: string | null;
  heard: ReadonlySet<string>;
  /** The one voice that the page takes from each person. A changed page could publish many. */
  voices: Map<string, RemoteTrackPublication>;
  /** What the page last asked for each voice. A publication starts out unsubscribed. */
  asked: WeakMap<RemoteTrackPublication, boolean>;
}

/** One stay in voice, from the click to the leave. It outlives drops of the socket and of LiveKit. */
interface Stay {
  graph: SpatialGraph;
  mic: MediaStreamTrack | null;
  link: Link | null;
  /** True while the service owes an answer to a `voice` or `audio` frame. */
  asked: boolean;
  /** True once the service gave audio on this socket. Until then, `audio-unavailable` also takes the voice place back. */
  placed: boolean;
  wasOn: boolean;
  failures: number;
  timer: ReturnType<typeof setTimeout> | undefined;
  /** Sends a refused mute or unmute again. */
  repeat: ReturnType<typeof setTimeout> | undefined;
  joined: Promise<void>;
  resolve: () => void;
  reject: (error: ChatError) => void;
}

const nothing = (): void => undefined;

function microphoneError(cause: unknown): ChatError {
  const name = cause instanceof Error ? cause.name : "";
  // The other failures mean no microphone, or one that another program holds.
  return new ChatError(name === "NotAllowedError" || name === "SecurityError" ? "microphone-blocked" : "microphone-missing", cause);
}

/** Keeps the voice that plays while it is there. Otherwise the newest is the live one, since a reconnect can leave an old one behind. */
function pickVoice(publications: RemoteTrackPublication[], current: RemoteTrackPublication | undefined): RemoteTrackPublication | undefined {
  if (current && publications.includes(current)) return current;
  // The text compares with LiveKit's enum, which loads on a voice join only.
  return publications.filter(({ kind, source }) => String(kind) === "audio" && String(source) === "microphone").at(-1);
}

/** Runs the voice of one person: microphone, LiveKit room, who hears whom, and the audio scene (ADR-0102). */
export class VoiceSession {
  private readonly parts: VoiceParts;
  private readonly host: VoiceHost;
  private readonly microphone: MediaTrackConstraints;
  private stay: Stay | null = null;
  private available = false;
  /** The peers that the app last heard of as talking. */
  private talking: string[] = [];
  private info: VoiceInfo = { status: "off", muted: false, available: false };

  constructor(parts: VoiceParts, host: VoiceHost, microphone: MediaTrackConstraints) {
    this.parts = parts;
    this.host = host;
    this.microphone = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...microphone };
  }

  /** The object stays the same until something changes, so a view can compare. */
  get state(): VoiceInfo {
    return this.info;
  }

  get graph(): SpatialGraph | null {
    return this.stay?.graph ?? null;
  }

  /** How loud this person, or a voice that plays, is now. 0 for everyone else. */
  level(peerId: string): number {
    const { stay } = this;
    if (!stay) return 0;
    if (peerId !== this.host.space().me.peerId) return stay.graph.level(peerId) ?? 0;
    if (this.info.muted) return 0;
    return stay.graph.ownLevel() ?? (this.talking.includes(peerId) ? 1 : 0);
  }

  /** Resolves once others can hear this person. Call it inside a click, because browsers start audio only then. */
  async join(muted?: boolean): Promise<void> {
    if (this.stay) {
      if (muted !== undefined) this.setMuted(muted);
      return this.stay.joined;
    }
    if (!this.host.connected()) throw new ChatError("not-connected");
    if (!this.available) throw new ChatError("no-voice");
    let resolve = nothing;
    let reject: Stay["reject"] = nothing;
    const joined = new Promise<void>((onJoined, onFailed) => {
      resolve = onJoined;
      reject = onFailed;
    });
    // The caller gets the failure through the promise that this method returns.
    joined.catch(nothing);
    const stay: Stay = {
      graph: this.parts.createGraph(),
      mic: null,
      link: null,
      asked: false,
      placed: false,
      wasOn: false,
      failures: 0,
      timer: undefined,
      repeat: undefined,
      joined,
      resolve,
      reject,
    };
    this.stay = stay;
    this.set({ status: "joining", muted: muted ?? false });
    // Each event can make the app leave voice, so every step after one checks that this stay still counts.
    if (this.stay !== stay) return joined;
    // LiveKit loads while the person answers the prompt. `connect` reports a failure.
    this.parts.loadLiveKit().catch(nothing);
    void this.openMicrophone(stay);
    return joined;
  }

  setMuted(muted: boolean): void {
    const { stay } = this;
    if (!stay || this.info.muted === muted) return;
    this.set({ muted });
    this.quiet(stay, this.host.space().me.peerId);
    if (!stay.mic || this.stay !== stay || this.info.muted !== muted) return;
    // The track goes quiet at once. LiveKit and the service hear about it right after.
    stay.mic.enabled = !muted;
    void this.syncTrack(stay.link);
    this.host.send({ type: "voice", state: muted ? "muted" : "live" });
  }

  leave(): void {
    if (this.stay) this.finish(this.stay, new ChatError("voice-cancelled"));
  }

  /** The socket joined, as a new peer. Voice then needs a new LiveKit connection. */
  welcomed(available: boolean): void {
    this.available = available;
    this.set({});
    const { stay } = this;
    if (!stay) return;
    if (!available) return this.fail(stay, new ChatError("no-voice"));
    // The back-forward cache ends the microphone in some browsers.
    if (stay.mic?.readyState === "ended") {
      stay.mic = null;
      void this.openMicrophone(stay);
    } else if (stay.mic) this.announce(stay, stay.mic);
  }

  /** The socket went away, and the service ends its audio too. */
  dropped(): void {
    const { stay } = this;
    if (!stay) return;
    clearTimeout(stay.repeat);
    stay.asked = false;
    stay.placed = false;
    this.unlink(stay);
    if (this.stay === stay && stay.wasOn) this.set({ status: "reconnecting" });
  }

  /** The service sent an address and a token. */
  audio(url: string, token: string): void {
    const { stay } = this;
    // An answer after the time limit still counts, because the next request waits for its turn.
    if (!stay?.asked || !stay.mic) return;
    clearTimeout(stay.timer);
    stay.asked = false;
    stay.placed = true;
    const link: Link = { room: null, track: null, ready: false, allowed: null, heard: new Set(), voices: new Map(), asked: new WeakMap() };
    stay.link = link;
    void this.connect(stay, stay.mic, link, url, token);
  }

  /** True when the refusal was the answer to a request of voice. */
  refused(code: RefusedCode): boolean {
    const { stay } = this;
    if (!stay) return false;
    if (stay.asked) {
      stay.asked = false;
      if (code === "voice-full" || code === "no-voice") this.fail(stay, new ChatError(code));
      else this.audioFailed(stay, stay.placed ? "audio" : "voice");
      return true;
    }
    if (code !== "rate-limited") return false;
    // The others still see the old state, so the newest one goes out again.
    clearTimeout(stay.repeat);
    stay.repeat = setTimeout(() => this.host.send({ type: "voice", state: this.info.muted ? "muted" : "live" }), REPEAT_MS);
    return true;
  }

  /** Applies the current positions. The chat calls it on each change, at most a few times a second. */
  update(): void {
    const { stay } = this;
    const link = stay?.link;
    if (!stay || !link?.room || !link.ready) return;
    const { me, people, distances, nearest } = this.host.space();
    const { heard, allowed } = chooseHearing(me, people, link.heard, distances, nearest);
    const allowlist = allowed.join(" ");
    if (link.allowed !== allowlist) {
      link.allowed = allowlist;
      link.room.localParticipant.setTrackSubscriptionPermissions(
        false,
        allowed.map((participantIdentity) => ({ participantIdentity, allowAll: true })),
      );
    }
    link.heard = new Set(heard);
    const before = link.voices;
    link.voices = new Map();
    for (const { identity, trackPublications } of link.room.remoteParticipants.values()) {
      const chosen = pickVoice([...trackPublications.values()], before.get(identity));
      if (chosen) link.voices.set(identity, chosen);
      for (const publication of trackPublications.values()) {
        const wanted = publication === chosen && link.heard.has(identity);
        if ((link.asked.get(publication) ?? false) === wanted) continue;
        link.asked.set(publication, wanted);
        publication.setSubscribed(wanted);
      }
    }
    this.place(stay);
  }

  /** For tests: what arrived from each voice that plays. */
  async stats(): Promise<VoiceStats[]> {
    const list: VoiceStats[] = [];
    for (const { identity, trackPublications } of this.stay?.link?.room?.remoteParticipants.values() ?? []) {
      for (const { track } of trackPublications.values()) {
        const report = await track?.getRTCStatsReport();
        report?.forEach((entry: { type: string; bytesReceived?: number; totalAudioEnergy?: number }) => {
          if (entry.type !== "inbound-rtp") return;
          list.push({ peerId: identity, bytesReceived: entry.bytesReceived ?? 0, audioEnergy: entry.totalAudioEnergy ?? 0 });
        });
      }
    }
    return list;
  }

  private set(change: Partial<VoiceInfo>): void {
    const next = { ...this.info, ...change, available: this.available };
    if (next.status === this.info.status && next.muted === this.info.muted && next.available === this.info.available) return;
    this.info = next;
    this.host.changed(next);
  }

  /** Reports who talks, out of this person and the voices that play. LiveKit decides who talks, a few times a second. */
  private speak(stay: Stay): void {
    const own = this.host.space().me.peerId;
    const heard = stay.graph.peers;
    const talking = (stay.link?.room?.activeSpeakers ?? [])
      .map(({ identity }) => identity)
      .filter((peerId) => (peerId === own ? !this.info.muted : heard.includes(peerId)))
      .sort();
    if (talking.join(" ") === this.talking.join(" ")) return;
    this.talking = talking;
    this.host.speaking(talking);
  }

  /**
   * Takes one peer, or everyone, off LiveKit's list of who talks. LiveKit sends news of a voice only while the page
   * receives it, and only the changes. So someone who goes out of range while they talk would stay on the list.
   */
  private quiet(stay: Stay, peerId?: string): void {
    const room = stay.link?.room;
    if (room) room.activeSpeakers = room.activeSpeakers.filter(({ identity }) => peerId !== undefined && identity !== peerId);
    this.speak(stay);
  }

  private place({ graph }: Stay): void {
    const { me, people, distances } = this.host.space();
    const places = new Map(people.map((person) => [person.peerId, person]));
    graph.place(me, (peerId) => places.get(peerId), distances);
  }

  private async openMicrophone(stay: Stay): Promise<void> {
    let mic: MediaStreamTrack | undefined;
    try {
      const stream = await this.parts.getUserMedia({ audio: this.microphone });
      mic = stream.getAudioTracks()[0];
    } catch (cause) {
      return this.fail(stay, microphoneError(cause));
    }
    if (!mic) return this.fail(stay, new ChatError("microphone-missing"));
    if (this.stay !== stay) return mic.stop();
    stay.mic = mic;
    stay.graph.measureOwn(mic);
    mic.enabled = !this.info.muted;
    const track = mic;
    track.addEventListener("ended", () => {
      // While the page is in the back-forward cache, the next welcome opens a new one.
      if (stay.mic === track && this.host.connected()) this.fail(stay, new ChatError("microphone-lost"));
    });
    this.announce(stay, track);
  }

  /** Takes a voice place. The service answers with an `audio` frame. While the socket is away, the next welcome does this. */
  private announce(stay: Stay, mic: MediaStreamTrack): void {
    if (this.host.send({ type: "voice", state: mic.enabled ? "live" : "muted" })) this.wait(stay);
  }

  private wait(stay: Stay): void {
    clearTimeout(stay.timer);
    stay.asked = true;
    // The service may hold a place for this person already, so the next request is for audio alone.
    stay.timer = setTimeout(() => this.audioFailed(stay, "audio"), AUDIO_TIMEOUT_MS);
  }

  private async connect(stay: Stay, mic: MediaStreamTrack, link: Link, url: string, token: string): Promise<void> {
    const current = (): boolean => this.stay === stay && stay.link === link;
    try {
      const livekit = await this.parts.loadLiveKit();
      if (!current()) return;
      // The SDK handles a page leave itself, so a page from the back-forward cache gets its voice back.
      const room = new livekit.Room({ stopLocalTrackOnUnpublish: false, disconnectOnPageLeave: false });
      link.room = room;
      this.listen(stay, link, room, livekit);
      await room.connect(url, token, { autoSubscribe: false });
      if (!current()) return;
      link.ready = true;
      // The allowlist goes first, so nobody out of range hears the first words.
      this.update();
      link.track = new livekit.LocalAudioTrack(mic, undefined, true);
      await this.syncTrack(link);
      if (!current()) return;
      // The default bit rate suits music, and a listener pays it for each voice in range.
      await room.localParticipant.publishTrack(link.track, {
        source: livekit.Track.Source.Microphone,
        audioPreset: livekit.AudioPresets.speech,
      });
      if (!current()) return;
      stay.failures = 0;
      stay.wasOn = true;
      stay.resolve();
      this.set({ status: "on" });
    } catch {
      if (current()) this.audioFailed(stay, "audio");
    }
  }

  private listen(stay: Stay, link: Link, room: Room, { RoomEvent, DisconnectReason }: LiveKit): void {
    const current = (): boolean => this.stay === stay && stay.link === link;
    const update = (): void => {
      if (current()) this.update();
    };
    // LiveKit makes new publications after its own reconnect, and each one starts unsubscribed.
    // When the voice of a person goes, another one of the same person may take its place.
    room.on(RoomEvent.TrackPublished, update).on(RoomEvent.TrackUnpublished, update).on(RoomEvent.ParticipantConnected, update);
    room.on(RoomEvent.ActiveSpeakersChanged, () => {
      if (current()) this.speak(stay);
    });
    // News of who stopped can get lost while the connection is away.
    room.on(RoomEvent.SignalReconnecting, () => {
      if (current()) this.quiet(stay);
    });
    room.on(RoomEvent.Reconnecting, () => {
      if (current()) this.quiet(stay);
      if (current() && stay.wasOn) this.set({ status: "reconnecting" });
    });
    room.on(RoomEvent.Reconnected, () => {
      update();
      if (current() && stay.wasOn) this.set({ status: "on" });
    });
    room.on(RoomEvent.TrackSubscribed, (track, _publication, { identity }) => {
      if (!current()) return;
      stay.graph.add(identity, track.mediaStreamTrack, this.host.space().distances.reference);
      this.place(stay);
      this.host.hearing(stay.graph.peers);
    });
    room.on(RoomEvent.TrackUnsubscribed, (track, _publication, { identity }) => {
      if (!current()) return;
      stay.graph.remove(identity, track.mediaStreamTrack);
      this.host.hearing(stay.graph.peers);
      // A newer track of the same person may play on.
      if (current() && !stay.graph.peers.includes(identity)) this.quiet(stay, identity);
    });
    room.on(RoomEvent.Disconnected, (reason) => {
      if (!current()) return;
      if (reason === DisconnectReason.PARTICIPANT_REMOVED || reason === DisconnectReason.DUPLICATE_IDENTITY) this.removed(stay);
      else this.audioFailed(stay, "audio");
    });
  }

  /** Brings LiveKit's mute in line with the state. LiveKit queues the calls of one track. */
  private async syncTrack(link: Link | null): Promise<void> {
    const track = link?.track;
    if (!track) return;
    await (this.info.muted ? track.mute() : track.unmute());
  }

  /** The service also ends the audio when it closes the socket, and that news can arrive later. A drop keeps the stay. */
  private removed(stay: Stay): void {
    this.unlink(stay);
    if (this.stay === stay && stay.wasOn) this.set({ status: "reconnecting" });
    if (this.stay !== stay) return;
    stay.timer = setTimeout(() => this.fail(stay, new ChatError("voice-removed")), REMOVAL_GRACE_MS);
  }

  /** A first join fails with an error. Later, the page sends the `next` request after a wait. */
  private audioFailed(stay: Stay, next: "voice" | "audio"): void {
    this.unlink(stay);
    if (this.stay !== stay) return;
    if (!stay.wasOn) return this.fail(stay, new ChatError("audio-unavailable"));
    this.set({ status: "reconnecting" });
    if (this.stay !== stay) return;
    stay.timer = setTimeout(() => {
      if (next === "voice" && stay.mic) this.announce(stay, stay.mic);
      else if (this.host.send({ type: "audio" })) this.wait(stay);
    }, backoff(stay.failures++));
  }

  /** Lets go of LiveKit, and keeps the microphone and the audio scene. It ends with an event, so the app may leave in it. */
  private unlink(stay: Stay): void {
    clearTimeout(stay.timer);
    const { link } = stay;
    if (!link) return;
    stay.link = null;
    // False keeps the microphone track alive for the next connection.
    void link.room?.disconnect(false).catch(nothing);
    const played = stay.graph.peers.length > 0;
    stay.graph.clear();
    if (played) this.host.hearing([]);
    // The handler above may have joined voice again. Nobody talks in that new stay yet.
    if (this.talking.length === 0) return;
    this.talking = [];
    this.host.speaking([]);
  }

  private fail(stay: Stay, error: ChatError): void {
    if (this.stay !== stay) return;
    this.finish(stay, error);
    if (stay.wasOn) this.host.problem(error);
  }

  private finish(stay: Stay, error: ChatError): void {
    // The events go last, so a handler that joins again starts from a clean state.
    this.stay = null;
    clearTimeout(stay.repeat);
    stay.mic?.stop();
    // Without a microphone, the page never took a voice place.
    if (stay.mic) this.host.send({ type: "voice", state: "off" });
    stay.reject(error);
    this.unlink(stay);
    stay.graph.close();
    if (this.stay === null) this.set({ status: "off", muted: false });
  }
}
