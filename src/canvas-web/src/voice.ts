import type { HocuspocusProvider } from "@hocuspocus/provider";
import { parseCursor, parseInboundSignal, readPresence, type SignalCandidate, type SignalData } from "board-model";
import { isCacheReturn, restoreEmptyPresence } from "./presence-return.ts";
import { createSignalPacer } from "./signal-pacer.ts";
import { distanceBetween, MAX_VOICE_LINKS, meshLinks, rangeGain, voicePosition } from "./range.ts";
import { audioPosition, listenerPosition, REF_DISTANCE, type AudioPoint, type BoardPoint } from "./spatial.ts";
import type { IceGrant } from "./turn-credentials.ts";

export interface VoicePeer {
  clientId: number;
  name: string;
  muted: boolean;
}

/** Lists the other people on the board whose presence is in voice. It skips the own user's other tabs (ADR-0056). */
export function voicePeers(states: Map<number, unknown>, ownClientId: number, ownUserId?: string): VoicePeer[] {
  const peers: VoicePeer[] = [];
  for (const [clientId, state] of states) {
    if (clientId === ownClientId) continue;
    const presence = readPresence(state);
    if (!presence?.voice) continue;
    if (ownUserId !== undefined && presence.user.id === ownUserId) continue;
    peers.push({ clientId, name: presence.user.name, muted: presence.voice.muted });
  }
  return peers;
}

/** One person in the voice roster. `onBoard` is false while the person has no cursor (ADR-0091). */
export interface RosterEntry extends VoicePeer {
  onBoard: boolean;
}

/** Lists the other people in voice for the voice bar, with a flag for people off the board (ADR-0091). */
export function voiceRoster(states: Map<number, unknown>, ownClientId: number, ownUserId?: string): RosterEntry[] {
  return voicePeers(states, ownClientId, ownUserId).map((peer) => ({ ...peer, onBoard: readPresence(states.get(peer.clientId))?.cursor != null }));
}

/** The peer with the lower awareness client id sends the offer, so two offers never cross (ADR-0009). */
export function isOfferer(ownClientId: number, peerClientId: number): boolean {
  return ownClientId < peerClientId;
}

function isIceServer(value: unknown): value is RTCIceServer {
  if (typeof value !== "object" || value === null) return false;
  const { urls, username, credential } = value as Record<string, unknown>;
  const urlsOk = typeof urls === "string" || (Array.isArray(urls) && urls.every((url) => typeof url === "string"));
  return urlsOk && (username === undefined || typeof username === "string") && (credential === undefined || typeof credential === "string");
}

/** Reads `VITE_ICE_POLICY`. `relay` limits voice to TURN relay paths. Anything else keeps all paths (ADR-0065). */
export function parseIcePolicy(text: string | undefined): RTCIceTransportPolicy {
  return text?.trim().toLowerCase() === "relay" ? "relay" : "all";
}

/** Reads `VITE_ICE_SERVERS`. A missing or bad value gives no ICE servers. */
export function parseIceServers(text: string | undefined): RTCIceServer[] {
  if (!text) return [];
  try {
    const value: unknown = JSON.parse(text);
    return Array.isArray(value) && value.every(isIceServer) ? value : [];
  } catch {
    return [];
  }
}

export type VoiceStatus = "off" | "joining" | "on" | "blocked";

interface PeerLink {
  connection: RTCPeerConnection;
  audio: HTMLAudioElement;
  pendingCandidates: RTCIceCandidateInit[];
  source?: MediaStreamAudioSourceNode;
  panner?: PannerNode;
  /** Fades the voice to silence at the hearing radius (ADR-0011). */
  range?: GainNode;
  /** Sends the offer again while it has no answer (ADR-0092). */
  answerTimer?: ReturnType<typeof setTimeout>;
  /** When this side last sent its answer. A repeated offer gets at most one answer in ANSWER_GAP_MS. */
  answeredAt?: number;
}

/** One audio graph per page in voice: each panner feeds the master gain, and a probe reads each ear. */
interface AudioGraph {
  context: AudioContext;
  master: GainNode;
  ears: [AnalyserNode, AnalyserNode];
}

/** The time constant, in seconds, of each panner and listener move. */
const MOVE_TIME_CONSTANT = 0.05;
/** Voice renews TURN credentials at this share of their remaining lifetime (ADR-0074). */
const RENEW_AT = 0.8;
/** A failed renewal tries again after this long. */
const RENEW_RETRY_MS = 30_000;

/** Most candidates a link queues before its remote description. It drops the rest (ADR-0085). */
export const MAX_PENDING_CANDIDATES = 64;

/** Most link rebuilds one peer may cause inside the window (ADR-0085). */
export const MAX_REBUILDS = 3;

/** The window that `MAX_REBUILDS` counts over. */
export const REBUILD_WINDOW_MS = 60_000;

/** An offer waits this long for its answer. Then the same offer goes out again (ADR-0092). */
export const ANSWER_TIMEOUT_MS = 10_000;

/** Shorter than ANSWER_TIMEOUT_MS, so each repeated offer gets its answer and a flood does not (ADR-0092). */
const ANSWER_GAP_MS = 5000;

/**
 * Names the ICE session of a description. A repeated offer keeps it, and a rebuilt link changes it (ADR-0092).
 * A browser may reorder the lines when it stores a description, so the order does not count.
 */
function iceSession(sdp: string): string {
  return sdp.match(/^a=ice-(?:ufrag|pwd):\S+/gm)?.sort().join() ?? sdp;
}

export interface EarLevels {
  left: number;
  right: number;
  total: number;
}

export interface SpatialState {
  listener: AudioPoint;
  peers: Array<{ clientId: number; distance: number | null; gain: number } & AudioPoint>;
}

function makeGraph(): AudioGraph | null {
  if (typeof AudioContext === "undefined") return null;
  const context = new AudioContext();
  void context.resume().catch(() => undefined);
  const master = context.createGain();
  master.connect(context.destination);
  const splitter = context.createChannelSplitter(2);
  master.connect(splitter);
  const ears: [AnalyserNode, AnalyserNode] = [context.createAnalyser(), context.createAnalyser()];
  for (const ear of ears) {
    ear.fftSize = 8192;
    // Each read then shows the current sound only, with no blend of earlier reads.
    ear.smoothingTimeConstant = 0;
  }
  splitter.connect(ears[0], 0);
  splitter.connect(ears[1], 1);
  // The first HRTF panner starts loading the browser's HRTF data. Making one now, on the
  // join click, lets the data load before the first remote voice arrives.
  new PannerNode(context, { panningModel: "HRTF" });
  aimListener(context.listener);
  return { context, master, ears };
}

/** Faces the listener down -z with +y up. Firefox lacks the orientation AudioParams, so it uses `setOrientation`. */
export function aimListener(listener: AudioListener): void {
  if (!listener.forwardX) {
    listener.setOrientation(0, 0, -1, 0, 1, 0);
    return;
  }
  listener.forwardX.value = 0;
  listener.forwardY.value = 0;
  listener.forwardZ.value = -1;
  listener.upX.value = 0;
  listener.upY.value = 1;
  listener.upZ.value = 0;
}

/** Glides the listener to a point. Firefox lacks the position AudioParams, so it jumps with `setPosition`. */
export function placeListener(listener: AudioListener, point: AudioPoint, time: number): void {
  if (!listener.positionX) {
    listener.setPosition(point.x, point.y, point.z);
    return;
  }
  moveTo([listener.positionX, listener.positionY, listener.positionZ], [point.x, point.y, point.z], time);
}

/** The last target each param set moved to, so an unchanged target schedules nothing. */
const lastTargets = new WeakMap<AudioParam, number>();

function moveTo(params: AudioParam[], values: number[], time: number): void {
  params.forEach((param, i) => {
    const value = values[i]!;
    if (lastTargets.get(param) === value) return;
    lastTargets.set(param, value);
    // Hold the value where it is now, then glide from there to the new target.
    if (typeof param.cancelAndHoldAtTime === "function") param.cancelAndHoldAtTime(time);
    else param.cancelScheduledValues(time);
    param.setTargetAtTime(value, time, MOVE_TIME_CONSTANT);
  });
}

/** The band where the head shadows sound, so an ear's level there shows a voice's side. */
const SHADOW_BAND_HZ: [number, number] = [2000, 8000];

/** One ear's output level in dB: across the head-shadow band, and across all frequencies. */
function earLevel(analyser: AnalyserNode, sampleRate: number): { band: number; total: number } {
  const bins = new Float32Array(analyser.frequencyBinCount);
  analyser.getFloatFrequencyData(bins);
  const binHz = sampleRate / analyser.fftSize;
  let band = 0;
  let total = 0;
  bins.forEach((db, i) => {
    const power = 10 ** (db / 10);
    total += power;
    if (i * binHz >= SHADOW_BAND_HZ[0] && i * binHz < SHADOW_BAND_HZ[1]) band += power;
  });
  const toDb = (power: number) => (power > 0 ? Math.max(10 * Math.log10(power), -150) : -150);
  return { band: toDb(band), total: toDb(total) };
}

/** The `getStats` fields the mesh reads. */
interface StatsEntry {
  type: string;
  id?: string;
  kind?: string;
  bytesReceived?: number;
  bytesSent?: number;
  totalAudioEnergy?: number;
  state?: string;
  nominated?: boolean;
  localCandidateId?: string;
  candidateType?: string;
  relayProtocol?: string;
}

export interface PeerStats {
  clientId: number;
  connectionState: RTCPeerConnectionState;
  bytesReceived: number;
  bytesSent: number;
  /** Total energy of the received audio, which stays flat while the peer is muted. */
  audioEnergy: number;
  /** The local candidate type of the chosen path, such as `host` or `relay`, once one exists (ADR-0065). */
  pathType: string | null;
  /** The protocol between the browser and the relay on a relay path: `udp`, `tcp`, or `tls`. Null on other paths (ADR-0073). */
  relayProtocol: string | null;
}

/**
 * Runs the voice mesh for one board: one peer connection per voice peer, signalled
 * through sync-server as stateless messages (ADR-0009).
 */
export class VoiceMesh {
  private status: VoiceStatus = "off";
  private muted = false;
  private stream: MediaStream | null = null;
  private readonly links = new Map<number, PeerLink>();
  /** Recent rebuild times per peer, for the rebuild budget (ADR-0085). */
  private readonly rebuilds = new Map<number, number[]>();
  private rebuildSync: ReturnType<typeof setTimeout> | null = null;
  private readonly listeners = new Set<() => void>();
  private readonly onAwarenessChange = () => this.syncPeers();
  private readonly onStateless = ({ payload }: { payload: string }) => void this.onSignal(payload);
  private readonly onPageShow = (event: Event) => this.rejoin(event);
  private graph: AudioGraph | null = null;
  private lastOwnCursor: BoardPoint | null = null;
  private listenerTarget: AudioPoint = { x: 0, y: 0, z: 0 };
  private readonly peerTargets = new Map<number, AudioPoint>();
  private readonly peerDistances = new Map<number, number | null>();
  private ownPosition: BoardPoint | null = null;
  /** The link cap. Only the test hook changes it (ADR-0015). */
  private linkCap = MAX_VOICE_LINKS;
  /** The position this page last published in its voice state, while its cursor is null. */
  private publishedPosition: BoardPoint | null = null;
  /** Counts join attempts. A leave ends the current one, so a late microphone stops at once. */
  private joinAttempt = 0;
  /** Holds outbound signals under the relay cap (ADR-0032). */
  private readonly pacer = createSignalPacer((payload) => this.provider.sendStateless(payload));

  /** The world point under the view centre. The page sets it, and the listener stands there before any own cursor. */
  viewCentre: () => BoardPoint = () => ({ x: 0, y: 0 });

  /** The signed-in user id. The mesh never calls this user's other tabs. */
  ownUserId: string | undefined;

  /** Fetches short-lived TURN servers on each join and before they expire. Null or a failure keeps the current servers (ADR-0069, ADR-0074). */
  iceSource: (() => Promise<IceGrant | null>) | undefined;

  /** The pending credential renewal (ADR-0074). */
  private renewal: ReturnType<typeof setTimeout> | null = null;

  /** The servers this join fetched. Null means the static servers. */
  private fetchedIceServers: RTCIceServer[] | null = null;

  constructor(
    private readonly provider: HocuspocusProvider,
    private readonly iceServers: RTCIceServer[] = parseIceServers(import.meta.env.VITE_ICE_SERVERS),
    /** The target of `pageshow` events. Tests pass their own. */
    private readonly page: EventTarget | undefined = typeof window === "undefined" ? undefined : window,
    private readonly icePolicy: RTCIceTransportPolicy = parseIcePolicy(import.meta.env.VITE_ICE_POLICY),
  ) {}

  private snapshot: { status: VoiceStatus; muted: boolean } = { status: "off", muted: false };

  /** The current status and mute flag. The object stays the same until either changes, as React needs. */
  get state(): { status: VoiceStatus; muted: boolean } {
    return this.snapshot;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async join(): Promise<void> {
    if (this.status === "on" || this.status === "joining") return;
    this.setStatus("joining");
    const attempt = ++this.joinAttempt;
    // The fetch runs while the person answers the microphone prompt.
    const fetched = this.iceSource ? this.iceSource().catch(() => null) : Promise.resolve(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      if (attempt === this.joinAttempt) this.setStatus("blocked");
      return;
    }
    const grant = await fetched;
    this.fetchedIceServers = grant && grant.servers.length > 0 ? grant.servers : null;
    if (attempt !== this.joinAttempt) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    this.stream = stream;
    this.muted = false;
    this.graph = makeGraph();
    this.provider.on("stateless", this.onStateless);
    this.provider.awareness?.on("change", this.onAwarenessChange);
    this.page?.addEventListener("pageshow", this.onPageShow);
    this.publishedPosition = null;
    this.publishVoice();
    this.setStatus("on");
    this.syncPeers();
    this.scheduleRenewal(grant?.expiresAt ?? null);
  }

  /** Renews at 80 per cent of the remaining lifetime, at least 1 second ahead (ADR-0074). */
  private scheduleRenewal(expiresAt: number | null): void {
    if (expiresAt === null || !this.iceSource) return;
    const remaining = expiresAt - Date.now();
    this.armRenewal(Math.max(1000, remaining * RENEW_AT), expiresAt);
  }

  private armRenewal(delay: number, expiresAt: number): void {
    if (this.renewal) clearTimeout(this.renewal);
    const attempt = this.joinAttempt;
    this.renewal = setTimeout(() => {
      this.renewal = null;
      void this.renew(attempt, expiresAt);
    }, delay);
  }

  private async renew(attempt: number, expiresAt: number): Promise<void> {
    const grant = await (this.iceSource?.() ?? Promise.resolve(null)).catch(() => null);
    if (attempt !== this.joinAttempt || this.status !== "on") return;
    if (!grant || grant.servers.length === 0) {
      // The old credential still works until it expires, so the links keep it.
      if (Date.now() + RENEW_RETRY_MS < expiresAt) this.armRenewal(RENEW_RETRY_MS, expiresAt);
      return;
    }
    this.fetchedIceServers = grant.servers;
    for (const link of this.links.values()) {
      link.connection.setConfiguration({ iceServers: grant.servers, iceTransportPolicy: this.icePolicy });
    }
    this.scheduleRenewal(grant.expiresAt);
  }

  setMuted(muted: boolean): void {
    if (this.status !== "on") return;
    this.muted = muted;
    for (const track of this.stream?.getAudioTracks() ?? []) track.enabled = !muted;
    this.publishVoice();
    this.notify();
  }

  leave(): void {
    this.joinAttempt++;
    if (this.status === "off" || this.status === "blocked") {
      this.setStatus("off");
      return;
    }
    if (this.renewal) clearTimeout(this.renewal);
    this.renewal = null;
    if (this.rebuildSync) clearTimeout(this.rebuildSync);
    this.rebuildSync = null;
    this.rebuilds.clear();
    this.provider.off("stateless", this.onStateless);
    this.page?.removeEventListener("pageshow", this.onPageShow);
    this.pacer.clear();
    this.provider.awareness?.off("change", this.onAwarenessChange);
    for (const clientId of [...this.links.keys()]) this.closeLink(clientId);
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    this.stream = null;
    void this.graph?.context.close().catch(() => undefined);
    this.graph = null;
    this.muted = false;
    this.publishedPosition = null;
    this.peerDistances.clear();
    this.provider.awareness?.setLocalStateField("voice", null);
    this.setStatus("off");
  }

  destroy(): void {
    this.leave();
    this.listeners.clear();
  }

  /** Test hook: the listener and each peer's panner target in audio units. */
  spatial(): SpatialState {
    return {
      listener: this.listenerTarget,
      peers: [...this.links.keys()].map((clientId) => {
        const distance = this.peerDistances.get(clientId) ?? null;
        return { clientId, distance, gain: distance === null ? 0 : rangeGain(distance), ...(this.peerTargets.get(clientId) ?? this.listenerTarget) };
      }),
    };
  }

  /**
   * Test hook: each ear's output level in dB from 2 to 8 kHz, where the head shadows sound,
   * and the level of both ears across all frequencies. Without an audio graph, each reads -150.
   */
  levels(): EarLevels {
    if (!this.graph) return { left: -150, right: -150, total: -150 };
    const { context, ears } = this.graph;
    const left = earLevel(ears[0], context.sampleRate);
    const right = earLevel(ears[1], context.sampleRate);
    return { left: left.band, right: right.band, total: 10 * Math.log10(10 ** (left.total / 10) + 10 ** (right.total / 10)) };
  }

  /** Test hook: each peer link with its connection state and audio byte counts. */
  async stats(): Promise<PeerStats[]> {
    const list: PeerStats[] = [];
    for (const [clientId, link] of this.links) {
      let bytesReceived = 0;
      let bytesSent = 0;
      let audioEnergy = 0;
      let pairLocal: string | undefined;
      const candidateTypes = new Map<string, string>();
      const relayProtocols = new Map<string, string>();
      // Firefox can leave `getStats` unsettled on a link that closes meanwhile, so the read gives up after a second.
      const report = await Promise.race([
        link.connection.getStats(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1000)),
      ]);
      if (this.links.get(clientId) !== link) continue;
      report?.forEach((entry: StatsEntry) => {
        if (entry.type === "candidate-pair" && entry.state === "succeeded" && entry.nominated) pairLocal = entry.localCandidateId;
        if (entry.type === "local-candidate" && entry.id && entry.candidateType) candidateTypes.set(entry.id, entry.candidateType);
        if (entry.type === "local-candidate" && entry.id && entry.relayProtocol) relayProtocols.set(entry.id, entry.relayProtocol);
        if (entry.type === "inbound-rtp" && entry.kind === "audio") {
          bytesReceived += entry.bytesReceived ?? 0;
          audioEnergy += entry.totalAudioEnergy ?? 0;
        }
        if (entry.type === "outbound-rtp" && entry.kind === "audio") bytesSent += entry.bytesSent ?? 0;
      });
      const pathType = pairLocal ? (candidateTypes.get(pairLocal) ?? null) : null;
      const relayProtocol = pairLocal && pathType === "relay" ? (relayProtocols.get(pairLocal) ?? null) : null;
      list.push({ clientId, connectionState: link.connection.connectionState, bytesReceived, bytesSent, audioEnergy, pathType, relayProtocol });
    }
    return list;
  }

  private get ownClientId(): number | undefined {
    return this.provider.awareness?.clientID;
  }

  private setStatus(status: VoiceStatus): void {
    this.status = status;
    this.notify();
  }

  private notify(): void {
    if (this.snapshot.status !== this.status || this.snapshot.muted !== this.muted) {
      this.snapshot = { status: this.status, muted: this.muted };
    }
    for (const listener of this.listeners) listener();
  }

  /** After a return from the cache, publishes the voice state again and rebuilds every link (ADR-0032). */
  private rejoin(event: Event): void {
    const awareness = this.provider.awareness;
    if (!isCacheReturn(event) || this.status !== "on" || !awareness) return;
    for (const clientId of [...this.links.keys()]) this.closeLink(clientId);
    restoreEmptyPresence(awareness);
    this.publishVoice();
    this.syncPeers();
  }

  /** Writes the voice state. It carries a position only while the own cursor is null (ADR-0011). */
  private publishVoice(): void {
    const voice = this.publishedPosition ? { muted: this.muted, position: this.publishedPosition } : { muted: this.muted };
    this.provider.awareness?.setLocalStateField("voice", voice);
  }

  /** Test hook: sets the link cap for this page. Every page in a test must set the same cap. */
  setLinkCap(cap: number): void {
    this.linkCap = cap;
    this.syncPeers();
  }

  /** Test hook: this page's awareness client id. */
  get clientId(): number | undefined {
    return this.ownClientId;
  }

  /** The own voice position and each voice peer's, keyed by awareness client id. */
  private voicePositions(own: number, states: Map<number, unknown>): Map<number, BoardPoint | null> {
    const positions = new Map<number, BoardPoint | null>([[own, this.ownPosition]]);
    for (const peer of voicePeers(states, own, this.ownUserId)) {
      const presence = readPresence(states.get(peer.clientId));
      positions.set(peer.clientId, presence ? voicePosition(presence.cursor, presence.voice) : null);
    }
    return positions;
  }

  /** The peers to link by range and the cap (ADR-0011, ADR-0015). `extra` counts as linked. */
  private wantedPeers(own: number, extra?: number): Set<number> {
    const states = this.provider.awareness?.getStates() ?? new Map<number, unknown>();
    const linked = new Set(this.links.keys());
    if (extra !== undefined) linked.add(extra);
    return meshLinks(own, this.voicePositions(own, states), linked, this.linkCap);
  }

  private send(to: number, data: SignalData): void {
    this.pacer.push(JSON.stringify({ t: "signal", to, data }), to);
  }

  private syncPeers(): void {
    const own = this.ownClientId;
    const awareness = this.provider.awareness;
    if (this.status !== "on" || own === undefined || !awareness) return;
    this.updateOwnPosition();
    const peers = this.wantedPeers(own);
    for (const clientId of peers) {
      if (this.links.has(clientId) || this.overBudget(clientId)) continue;
      const link = this.openLink(clientId);
      if (isOfferer(own, clientId)) void this.sendOffer(clientId, link);
    }
    for (const clientId of [...this.links.keys()]) if (!peers.has(clientId)) this.closeLink(clientId);
    this.placeVoices();
    this.notify();
  }

  /**
   * Sets the own voice position: the cursor, else the last cursor, else the view centre (ADR-0010).
   * While the cursor is null, publishes that position so peers measure from it too (ADR-0011).
   */
  private updateOwnPosition(): void {
    const awareness = this.provider.awareness;
    if (!awareness) return;
    const own = parseCursor((awareness.getLocalState() as { cursor?: unknown } | null)?.cursor ?? null) ?? null;
    if (own) this.lastOwnCursor = own;
    this.ownPosition = listenerPosition(own, this.lastOwnCursor, this.viewCentre());
    const wanted = own ? null : this.ownPosition;
    const published = this.publishedPosition;
    if (wanted?.x === published?.x && wanted?.y === published?.y) return;
    this.publishedPosition = wanted;
    this.publishVoice();
  }

  /** Moves the listener, each panner to its peer's voice position, and each range gain (ADR-0010, ADR-0011). */
  private placeVoices(): void {
    const awareness = this.provider.awareness;
    if (!awareness || !this.ownPosition) return;
    this.listenerTarget = audioPosition(this.ownPosition);
    const states = awareness.getStates();
    this.peerDistances.clear();
    for (const clientId of this.links.keys()) {
      const presence = readPresence(states.get(clientId));
      const position = presence ? voicePosition(presence.cursor, presence.voice) : null;
      this.peerTargets.set(clientId, position ? audioPosition(position) : this.listenerTarget);
      this.peerDistances.set(clientId, distanceBetween(this.ownPosition, position));
    }
    for (const [clientId, link] of this.links) {
      const distance = this.peerDistances.get(clientId) ?? null;
      const gain = distance === null ? 0 : rangeGain(distance);
      if (!this.graph) link.audio.volume = gain;
    }
    if (!this.graph) return;
    const { context } = this.graph;
    const time = context.currentTime;
    const at = (point: AudioPoint) => [point.x, point.y, point.z];
    placeListener(context.listener, this.listenerTarget, time);
    for (const [clientId, link] of this.links) {
      const target = this.peerTargets.get(clientId);
      if (link.panner && target) moveTo([link.panner.positionX, link.panner.positionY, link.panner.positionZ], at(target), time);
      const distance = this.peerDistances.get(clientId) ?? null;
      if (link.range) moveTo([link.range.gain], [distance === null ? 0 : rangeGain(distance)], time);
    }
  }

  private noteRebuild(clientId: number): void {
    this.rebuilds.set(clientId, [...(this.rebuilds.get(clientId) ?? []), Date.now()]);
  }

  /** True when the peer spent its rebuilds. Then one timer syncs again once the oldest leaves the window. */
  private overBudget(clientId: number): boolean {
    const now = Date.now();
    const recent = (this.rebuilds.get(clientId) ?? []).filter((at) => now - at < REBUILD_WINDOW_MS);
    // A peer with no recent rebuild keeps no entry, so the map holds only active peers.
    if (recent.length === 0) this.rebuilds.delete(clientId);
    else this.rebuilds.set(clientId, recent);
    if (recent.length <= MAX_REBUILDS) return false;
    if (!this.rebuildSync) {
      const wait = (recent[0] as number) + REBUILD_WINDOW_MS - now;
      this.rebuildSync = setTimeout(() => {
        this.rebuildSync = null;
        this.syncPeers();
      }, wait);
    }
    return true;
  }

  private openLink(clientId: number): PeerLink {
    const connection = new RTCPeerConnection({ iceServers: this.fetchedIceServers ?? this.iceServers, iceTransportPolicy: this.icePolicy });
    const audio = document.createElement("audio");
    audio.autoplay = true;
    audio.dataset["voicePeer"] = String(clientId);
    document.body.append(audio);
    const link: PeerLink = { connection, audio, pendingCandidates: [] };
    for (const track of this.stream?.getAudioTracks() ?? []) connection.addTrack(track, this.stream as MediaStream);
    connection.ontrack = (event) => {
      const stream = event.streams[0] ?? new MediaStream([event.track]);
      audio.srcObject = stream;
      if (this.graph && !link.source) {
        // Chromium plays a remote stream through Web Audio only while a media element holds it.
        audio.muted = true;
        const { context, master } = this.graph;
        const panner = new PannerNode(context, {
          panningModel: "HRTF",
          distanceModel: "inverse",
          refDistance: REF_DISTANCE,
          rolloffFactor: 1,
        });
        const target = this.peerTargets.get(clientId) ?? this.listenerTarget;
        panner.positionX.value = target.x;
        panner.positionY.value = target.y;
        panner.positionZ.value = target.z;
        const range = context.createGain();
        const distance = this.peerDistances.get(clientId) ?? null;
        range.gain.value = distance === null ? 0 : rangeGain(distance);
        link.source = context.createMediaStreamSource(stream);
        link.source.connect(panner).connect(range).connect(master);
        link.panner = panner;
        link.range = range;
      }
      void audio.play().catch(() => undefined);
    };
    connection.onicecandidate = (event) => this.send(clientId, { candidate: event.candidate ? (event.candidate.toJSON() as SignalCandidate) : null });
    connection.onconnectionstatechange = () => {
      // A failed link closes, and the sync builds a fresh one (ADR-0032).
      if (connection.connectionState === "failed" && this.links.get(clientId) === link) {
        this.noteRebuild(clientId);
        this.closeLink(clientId);
        this.syncPeers();
      }
      this.notify();
    };
    this.links.set(clientId, link);
    return link;
  }

  /**
   * Sends the same offer again until its answer lands. An answerer out of range or over its budget drops an
   * offer without a word. The link stays, so a late answer still fits it (ADR-0092).
   */
  private repeatOffer(clientId: number, link: PeerLink): void {
    link.answerTimer = setTimeout(() => {
      // By now the local description also lists the candidates that the peer missed.
      const sdp = link.connection.localDescription?.sdp;
      if (sdp) this.send(clientId, { description: { type: "offer", sdp } });
      this.repeatOffer(clientId, link);
    }, ANSWER_TIMEOUT_MS);
  }

  private closeLink(clientId: number): void {
    const link = this.links.get(clientId);
    if (!link) return;
    this.links.delete(clientId);
    clearTimeout(link.answerTimer);
    // Signals still queued for the old link would reach the peer after a rebuild (ADR-0046).
    this.pacer.drop(clientId);
    this.peerTargets.delete(clientId);
    this.peerDistances.delete(clientId);
    link.source?.disconnect();
    link.panner?.disconnect();
    link.range?.disconnect();
    link.connection.close();
    link.audio.srcObject = null;
    link.audio.remove();
  }

  /** Sends an offer. A failed step closes the link if it is still current, so a later sync rebuilds it. */
  private async sendOffer(clientId: number, link: PeerLink): Promise<void> {
    try {
      const offer = await link.connection.createOffer();
      await link.connection.setLocalDescription(offer);
      if (this.links.get(clientId) !== link) return;
      this.send(clientId, { description: { type: "offer", sdp: offer.sdp ?? "" } });
      this.repeatOffer(clientId, link);
    } catch {
      if (this.links.get(clientId) === link) this.closeLink(clientId);
    }
  }

  private async onSignal(payload: string): Promise<void> {
    const signal = parseInboundSignal(payload);
    const own = this.ownClientId;
    if (!signal || this.status !== "on" || own === undefined) return;
    // An answerer takes an offer only from a peer within the close radius and the cap (ADR-0011, ADR-0015).
    const inRange = () => this.wantedPeers(own, signal.from).has(signal.from);
    // A fresh offer on an answered link means the peer rebuilt it, so this side starts afresh too (ADR-0032).
    const offer = "description" in signal.data && signal.data.description.type === "offer" ? signal.data.description : null;
    const current = this.links.get(signal.from);
    if (offer && !isOfferer(own, signal.from) && current?.connection.remoteDescription) {
      if (iceSession(offer.sdp) === iceSession(current.connection.remoteDescription.sdp)) {
        // The peer repeats its offer, so it missed the answer. The link stays (ADR-0092).
        const answer = current.connection.localDescription;
        if (answer?.type !== "answer" || Date.now() - (current.answeredAt ?? 0) < ANSWER_GAP_MS) return;
        current.answeredAt = Date.now();
        this.send(signal.from, { description: { type: "answer", sdp: answer.sdp } });
        return;
      }
      // A fresh offer spends the same budget as a failed link, so offer floods stay bounded (ADR-0085).
      this.noteRebuild(signal.from);
      if (this.overBudget(signal.from)) return;
      this.closeLink(signal.from);
    }
    let link = this.links.get(signal.from);
    if (!link && !isOfferer(own, signal.from) && inRange()) {
      link = this.openLink(signal.from);
      // A link opened here missed the sync's placement, so its gain would stay 0 (ADR-0046).
      this.placeVoices();
    }
    if (!link) return;
    const { connection } = link;
    // Each wait below can outlast the link, and a closed link sends and applies nothing (ADR-0092).
    const closed = () => this.links.get(signal.from) !== link;
    try {
      if ("description" in signal.data) {
        const { type, sdp } = signal.data.description;
        if (type === "offer" && isOfferer(own, signal.from)) return;
        // Only a link that waits for an answer takes one. A stale or unasked answer drops (ADR-0085).
        if (type === "answer" && connection.signalingState !== "have-local-offer") return;
        await connection.setRemoteDescription({ type, sdp });
        clearTimeout(link.answerTimer);
        for (const candidate of link.pendingCandidates.splice(0)) {
          if (closed()) return;
          await connection.addIceCandidate(candidate);
        }
        if (type === "offer") {
          if (closed()) return;
          const answer = await connection.createAnswer();
          if (closed()) return;
          await connection.setLocalDescription(answer);
          if (closed()) return;
          link.answeredAt = Date.now();
          this.send(signal.from, { description: { type: "answer", sdp: answer.sdp ?? "" } });
        }
      } else if (signal.data.candidate) {
        if (connection.remoteDescription) await connection.addIceCandidate(signal.data.candidate);
        else if (link.pendingCandidates.length < MAX_PENDING_CANDIDATES) link.pendingCandidates.push(signal.data.candidate);
      }
    } catch {
      // A failed step leaves this link unconnected. Its failed state or a fresh offer rebuilds it (ADR-0032).
    }
  }
}
