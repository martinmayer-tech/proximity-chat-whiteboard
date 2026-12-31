import { vi } from "vitest";

/** Records what the graph does to one AudioParam. */
export class FakeParam {
  value = 0;
  glides: { value: number; time: number }[] = [];
  cancelAndHoldAtTime = vi.fn();
  cancelScheduledValues = vi.fn();
  setTargetAtTime = vi.fn((value: number, time: number) => {
    this.glides.push({ value, time });
    this.value = value;
  });
}

export class FakeNode {
  readonly kind: string;
  outputs: FakeNode[] = [];
  gain = new FakeParam();
  positionX = new FakeParam();
  positionY = new FakeParam();
  positionZ = new FakeParam();
  panningModel = "";
  distanceModel = "";
  refDistance = 0;
  rolloffFactor = 0;
  fftSize = 0;
  smoothingTimeConstant = 1;
  stream: FakeStream | null = null;
  /** The decibels that each bin reads. */
  bins: number[] = [];
  get frequencyBinCount(): number {
    return this.bins.length;
  }
  /** The height of a square wave that plays through the node, so its loudness is known. */
  wave = 0;
  getFloatTimeDomainData(into: Float32Array): void {
    into.forEach((_, i) => (into[i] = i % 2 ? this.wave : -this.wave));
  }
  constructor(kind: string) {
    this.kind = kind;
  }
  connect(next: FakeNode): FakeNode {
    this.outputs.push(next);
    return next;
  }
  disconnect(): void {
    this.outputs = [];
  }
  getFloatFrequencyData(into: Float32Array): void {
    into.set(this.bins);
  }
}

export class FakeListener {
  forwardX: FakeParam | undefined = new FakeParam();
  forwardY = new FakeParam();
  forwardZ = new FakeParam();
  upX = new FakeParam();
  upY = new FakeParam();
  upZ = new FakeParam();
  positionX: FakeParam | undefined = new FakeParam();
  positionY = new FakeParam();
  positionZ = new FakeParam();
  setPosition = vi.fn();
  setOrientation = vi.fn();
}

export class FakeContext {
  state = "suspended";
  currentTime = 7;
  sampleRate = 48_000;
  destination = new FakeNode("destination");
  listener = new FakeListener();
  nodes: FakeNode[] = [];
  resume = vi.fn(() => {
    this.state = "running";
    return Promise.resolve();
  });
  close = vi.fn(() => Promise.resolve());
  private make(kind: string): FakeNode {
    const node = new FakeNode(kind);
    this.nodes.push(node);
    return node;
  }
  createGain = (): FakeNode => this.make("gain");
  createPanner = (): FakeNode => this.make("panner");
  createAnalyser = (): FakeNode => this.make("analyser");
  createChannelSplitter = (): FakeNode => this.make("splitter");
  createMediaStreamSource = (stream: FakeStream): FakeNode => Object.assign(this.make("source"), { stream });
  of(kind: string): FakeNode[] {
    return this.nodes.filter((node) => node.kind === kind);
  }
}

export class FakeStream {
  readonly tracks: unknown[];
  constructor(tracks: unknown[] = []) {
    this.tracks = tracks;
  }
  getAudioTracks(): unknown[] {
    return this.tracks;
  }
}

export class FakeTrack extends EventTarget {
  enabled = true;
  readyState = "live";
  stop = vi.fn(() => {
    this.readyState = "ended";
  });
}

export class FakeAudioElement {
  muted = false;
  srcObject: unknown = null;
  play = vi.fn(() => Promise.resolve());
}
