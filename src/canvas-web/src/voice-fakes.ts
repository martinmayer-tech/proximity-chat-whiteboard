import { vi } from "vitest";

/** An awareness with the y-protocols rules the mesh relies on: a field write does nothing while the local state is null. */
export class FakeAwareness {
  private readonly states = new Map<number, Record<string, unknown>>();
  private readonly handlers = new Set<() => void>();

  constructor(readonly clientID: number) {}

  getLocalState(): Record<string, unknown> | null {
    return this.states.get(this.clientID) ?? null;
  }

  setLocalState(state: Record<string, unknown> | null): void {
    if (state === null) this.states.delete(this.clientID);
    else this.states.set(this.clientID, state);
    this.emit();
  }

  setLocalStateField(field: string, value: unknown): void {
    const state = this.getLocalState();
    if (state !== null) this.setLocalState({ ...state, [field]: value });
  }

  getStates(): Map<number, Record<string, unknown>> {
    return this.states;
  }

  /** Sets or clears a peer's state, as a remote update would. */
  setRemote(clientId: number, state: Record<string, unknown> | null): void {
    if (state === null) this.states.delete(clientId);
    else this.states.set(clientId, state);
    this.emit();
  }

  on(_event: string, handler: () => void): void {
    this.handlers.add(handler);
  }

  off(_event: string, handler: () => void): void {
    this.handlers.delete(handler);
  }

  private emit(): void {
    for (const handler of [...this.handlers]) handler();
  }
}

/** A provider that records each stateless payload and lets a test deliver inbound ones. */
export class FakeProvider {
  readonly sent: Array<{ at: number; payload: unknown }> = [];
  private readonly stateless = new Set<(event: { payload: string }) => void>();

  constructor(readonly awareness: FakeAwareness) {}

  on(_event: string, handler: (event: { payload: string }) => void): void {
    this.stateless.add(handler);
  }

  off(_event: string, handler: (event: { payload: string }) => void): void {
    this.stateless.delete(handler);
  }

  sendStateless(payload: string): void {
    this.sent.push({ at: Date.now(), payload: JSON.parse(payload) });
  }

  deliver(from: number, data: unknown): void {
    for (const handler of [...this.stateless]) handler({ payload: JSON.stringify({ t: "signal", from, data }) });
  }
}

export interface FakeTrack {
  enabled: boolean;
  stopped: boolean;
  stop(): void;
}

export function fakeStream(): MediaStream & { tracks: FakeTrack[] } {
  const track: FakeTrack = { enabled: true, stopped: false, stop: () => void (track.stopped = true) };
  const tracks = [track];
  return { tracks, getAudioTracks: () => tracks, getTracks: () => tracks } as unknown as MediaStream & { tracks: FakeTrack[] };
}

/** A peer connection that records its steps. A test turns its state or makes `createOffer` reject. */
export class FakePeerConnection {
  static all: FakePeerConnection[] = [];
  static rejectOffers = false;
  connectionState: RTCPeerConnectionState = "new";
  signalingState: RTCSignalingState = "stable";
  /** Each candidate the connection applied, in order. */
  candidates: RTCIceCandidateInit[] = [];
  remoteDescription: RTCSessionDescriptionInit | null = null;
  localDescription: RTCSessionDescriptionInit | null = null;
  closed = false;
  ontrack: ((event: unknown) => void) | null = null;
  onicecandidate: ((event: unknown) => void) | null = null;
  onconnectionstatechange: (() => void) | null = null;
  /** The report `getStats` returns. Tests fill it. */
  report = new Map<string, unknown>();
  /** Each configuration `setConfiguration` received, in order. */
  configured: RTCConfiguration[] = [];

  constructor(readonly config: RTCConfiguration = {}) {
    FakePeerConnection.all.push(this);
  }

  addTrack(): void {}

  createOffer(): Promise<RTCSessionDescriptionInit> {
    if (FakePeerConnection.rejectOffers) return Promise.reject(new Error("InvalidStateError"));
    return Promise.resolve({ type: "offer", sdp: "offer" });
  }

  createAnswer(): Promise<RTCSessionDescriptionInit> {
    return Promise.resolve({ type: "answer", sdp: "answer" });
  }

  setLocalDescription(description: RTCSessionDescriptionInit): Promise<void> {
    this.localDescription = description;
    this.signalingState = description.type === "offer" ? "have-local-offer" : "stable";
    return Promise.resolve();
  }

  setRemoteDescription(description: RTCSessionDescriptionInit): Promise<void> {
    this.remoteDescription = description;
    this.signalingState = description.type === "offer" ? "have-remote-offer" : "stable";
    return Promise.resolve();
  }

  addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    this.candidates.push(candidate);
    return Promise.resolve();
  }

  getStats(): Promise<Map<string, unknown>> {
    return Promise.resolve(this.report);
  }

  setConfiguration(config: RTCConfiguration): void {
    this.configured.push(config);
  }

  close(): void {
    this.closed = true;
    this.connectionState = "closed";
  }

  turn(state: RTCPeerConnectionState): void {
    this.connectionState = state;
    this.onconnectionstatechange?.();
  }
}

/** Installs fake browser globals for a mesh test, with a microphone the test resolves. */
export function installVoiceGlobals(): { microphone: Array<(stream: MediaStream) => void> } {
  const microphone: Array<(stream: MediaStream) => void> = [];
  FakePeerConnection.all = [];
  FakePeerConnection.rejectOffers = false;
  vi.stubGlobal("RTCPeerConnection", FakePeerConnection);
  vi.stubGlobal("navigator", {
    mediaDevices: { getUserMedia: () => new Promise<MediaStream>((resolve) => microphone.push(resolve)) },
  });
  vi.stubGlobal("document", {
    createElement: () => ({ dataset: {}, remove() {}, play: () => Promise.resolve(undefined) }),
    body: { append() {} },
  });
  return { microphone };
}

/** A peer presence in voice near the origin. */
export function peerState(name: string, x = 10): Record<string, unknown> {
  return { user: { id: name, name, colour: "#d62828" }, cursor: { x, y: 0 }, voice: { muted: false } };
}

/** Lets pending promise steps run. */
export async function settle(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}
