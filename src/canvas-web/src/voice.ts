import type { HocuspocusProvider } from "@hocuspocus/provider";
import { parseCursor, parseInboundSignal, readPresence, type SignalCandidate, type SignalData } from "board-model";
import { audioPosition, listenerPosition, REF_DISTANCE, type AudioPoint, type BoardPoint } from "./spatial.ts";

export interface VoicePeer {
  clientId: number;
  name: string;
  muted: boolean;
}

/** Lists the other people on the board whose presence is in voice. */
export function voicePeers(states: Map<number, unknown>, ownClientId: number): VoicePeer[] {
  const peers: VoicePeer[] = [];
  for (const [clientId, state] of states) {
    if (clientId === ownClientId) continue;
    const presence = readPresence(state);
    if (!presence?.voice) continue;
    peers.push({ clientId, name: presence.user.name, muted: presence.voice.muted });
  }
  return peers;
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
}

/** One audio graph per page in voice: each panner feeds the master gain, and a probe reads each ear. */
interface AudioGraph {
  context: AudioContext;
  master: GainNode;
  ears: [AnalyserNode, AnalyserNode];
}

/** The time constant, in seconds, of each panner and listener move. */
const MOVE_TIME_CONSTANT = 0.05;

export interface EarLevels {
  left: number;
  right: number;
  total: number;
}

export interface SpatialState {
  listener: AudioPoint;
  peers: Array<{ clientId: number } & AudioPoint>;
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
  const { listener } = context;
  listener.forwardX.value = 0;
  listener.forwardY.value = 0;
  listener.forwardZ.value = -1;
  listener.upX.value = 0;
  listener.upY.value = 1;
  listener.upZ.value = 0;
  return { context, master, ears };
}

/** The last target each param set moved to, so an unchanged target schedules nothing. */
const lastTargets = new WeakMap<AudioParam, number>();

function moveTo(params: [AudioParam, AudioParam, AudioParam], point: AudioPoint, time: number): void {
  const values = [point.x, point.y, point.z];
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

export interface PeerStats {
  clientId: number;
  connectionState: RTCPeerConnectionState;
  bytesReceived: number;
  bytesSent: number;
  /** Total energy of the received audio, which stays flat while the peer is muted. */
  audioEnergy: number;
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
  private readonly listeners = new Set<() => void>();
  private readonly onAwarenessChange = () => this.syncPeers();
  private readonly onStateless = ({ payload }: { payload: string }) => void this.onSignal(payload);
  private graph: AudioGraph | null = null;
  private lastOwnCursor: BoardPoint | null = null;
  private listenerTarget: AudioPoint = { x: 0, y: 0, z: 0 };
  private readonly peerTargets = new Map<number, AudioPoint>();

  /** The world point under the view centre. The page sets it, and the listener stands there before any own cursor. */
  viewCentre: () => BoardPoint = () => ({ x: 0, y: 0 });

  constructor(
    private readonly provider: HocuspocusProvider,
    private readonly iceServers: RTCIceServer[] = parseIceServers(import.meta.env.VITE_ICE_SERVERS),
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
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      this.setStatus("blocked");
      return;
    }
    this.muted = false;
    this.graph = makeGraph();
    this.provider.on("stateless", this.onStateless);
    this.provider.awareness?.on("change", this.onAwarenessChange);
    this.provider.awareness?.setLocalStateField("voice", { muted: false });
    this.setStatus("on");
    this.syncPeers();
  }

  setMuted(muted: boolean): void {
    if (this.status !== "on") return;
    this.muted = muted;
    for (const track of this.stream?.getAudioTracks() ?? []) track.enabled = !muted;
    this.provider.awareness?.setLocalStateField("voice", { muted });
    this.notify();
  }

  leave(): void {
    if (this.status === "off" || this.status === "blocked") {
      this.setStatus("off");
      return;
    }
    this.provider.off("stateless", this.onStateless);
    this.provider.awareness?.off("change", this.onAwarenessChange);
    for (const clientId of [...this.links.keys()]) this.closeLink(clientId);
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    this.stream = null;
    void this.graph?.context.close().catch(() => undefined);
    this.graph = null;
    this.muted = false;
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
      peers: [...this.links.keys()].map((clientId) => ({ clientId, ...(this.peerTargets.get(clientId) ?? this.listenerTarget) })),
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
      const report = await link.connection.getStats();
      report.forEach((entry: { type: string; kind?: string; bytesReceived?: number; bytesSent?: number; totalAudioEnergy?: number }) => {
        if (entry.type === "inbound-rtp" && entry.kind === "audio") {
          bytesReceived += entry.bytesReceived ?? 0;
          audioEnergy += entry.totalAudioEnergy ?? 0;
        }
        if (entry.type === "outbound-rtp" && entry.kind === "audio") bytesSent += entry.bytesSent ?? 0;
      });
      list.push({ clientId, connectionState: link.connection.connectionState, bytesReceived, bytesSent, audioEnergy });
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

  private send(to: number, data: SignalData): void {
    this.provider.sendStateless(JSON.stringify({ t: "signal", to, data }));
  }

  private syncPeers(): void {
    const own = this.ownClientId;
    const awareness = this.provider.awareness;
    if (this.status !== "on" || own === undefined || !awareness) return;
    const peers = new Set(voicePeers(awareness.getStates(), own).map((peer) => peer.clientId));
    for (const clientId of peers) {
      if (this.links.has(clientId)) continue;
      const link = this.openLink(clientId);
      if (isOfferer(own, clientId)) void this.sendOffer(clientId, link);
    }
    for (const clientId of [...this.links.keys()]) if (!peers.has(clientId)) this.closeLink(clientId);
    this.placeVoices();
    this.notify();
  }

  /** Moves the listener to the own cursor and each panner to its peer's cursor (ADR-0010). */
  private placeVoices(): void {
    const awareness = this.provider.awareness;
    if (!awareness) return;
    const own = parseCursor((awareness.getLocalState() as { cursor?: unknown } | null)?.cursor ?? null) ?? null;
    if (own) this.lastOwnCursor = own;
    this.listenerTarget = audioPosition(listenerPosition(own, this.lastOwnCursor, this.viewCentre()));
    const states = awareness.getStates();
    for (const clientId of this.links.keys()) {
      const cursor = readPresence(states.get(clientId))?.cursor;
      this.peerTargets.set(clientId, cursor ? audioPosition(cursor) : this.listenerTarget);
    }
    if (!this.graph) return;
    const { context } = this.graph;
    const { listener } = context;
    moveTo([listener.positionX, listener.positionY, listener.positionZ], this.listenerTarget, context.currentTime);
    for (const [clientId, link] of this.links) {
      const target = this.peerTargets.get(clientId);
      if (link.panner && target) moveTo([link.panner.positionX, link.panner.positionY, link.panner.positionZ], target, context.currentTime);
    }
  }

  private openLink(clientId: number): PeerLink {
    const connection = new RTCPeerConnection({ iceServers: this.iceServers });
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
        link.source = context.createMediaStreamSource(stream);
        link.source.connect(panner).connect(master);
        link.panner = panner;
      }
      void audio.play().catch(() => undefined);
    };
    connection.onicecandidate = (event) => this.send(clientId, { candidate: event.candidate ? (event.candidate.toJSON() as SignalCandidate) : null });
    connection.onconnectionstatechange = () => this.notify();
    this.links.set(clientId, link);
    return link;
  }

  private closeLink(clientId: number): void {
    const link = this.links.get(clientId);
    if (!link) return;
    this.links.delete(clientId);
    this.peerTargets.delete(clientId);
    link.source?.disconnect();
    link.panner?.disconnect();
    link.connection.close();
    link.audio.srcObject = null;
    link.audio.remove();
  }

  private async sendOffer(clientId: number, link: PeerLink): Promise<void> {
    const offer = await link.connection.createOffer();
    await link.connection.setLocalDescription(offer);
    this.send(clientId, { description: { type: "offer", sdp: offer.sdp ?? "" } });
  }

  private async onSignal(payload: string): Promise<void> {
    const signal = parseInboundSignal(payload);
    const own = this.ownClientId;
    if (!signal || this.status !== "on" || own === undefined) return;
    const link = this.links.get(signal.from) ?? (isOfferer(own, signal.from) ? undefined : this.openLink(signal.from));
    if (!link) return;
    const { connection } = link;
    try {
      if ("description" in signal.data) {
        const { type, sdp } = signal.data.description;
        if (type === "offer" && isOfferer(own, signal.from)) return;
        await connection.setRemoteDescription({ type, sdp });
        for (const candidate of link.pendingCandidates.splice(0)) await connection.addIceCandidate(candidate);
        if (type === "offer") {
          const answer = await connection.createAnswer();
          await connection.setLocalDescription(answer);
          this.send(signal.from, { description: { type: "answer", sdp: answer.sdp ?? "" } });
        }
      } else if (signal.data.candidate) {
        if (connection.remoteDescription) await connection.addIceCandidate(signal.data.candidate);
        else link.pendingCandidates.push(signal.data.candidate);
      }
    } catch {
      // A failed step leaves this link unconnected. Leaving and joining voice again retries it.
    }
  }
}
