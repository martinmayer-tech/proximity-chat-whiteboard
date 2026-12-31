import { audioPosition, distanceBetween, facingGain, facingVector, rangeGain, type AudioPoint, type Distances, type Person } from "proximity-model";

/** The time constant, in seconds, of each glide of a place or a volume. */
const GLIDE = 0.05;
/** The band where the head shadows sound, so an ear's level there shows the side of a voice. */
const SHADOW_BAND_HZ = [2000, 8000] as const;
const SILENT_DB = -150;
/** The samples of one level. They span about 85 ms, so the level follows syllables and not single waves. */
const METER_SAMPLES = 4096;
/** The loudness that reads as 0, and the one that reads as 1. Speech into a normal microphone lies between them. */
const METER_DB = [-50, -10] as const;

/** Where someone is, and where they face. */
export type Place = Pick<Person, "position" | "facing">;

export interface EarLevels {
  /** Each ear from 2 to 8 kHz, in dB. */
  left: number;
  right: number;
  /** Both ears across all frequencies, in dB. */
  total: number;
}

export interface SpatialTargets {
  listener: AudioPoint;
  voices: ({ peerId: string; gain: number } & AudioPoint)[];
}

export interface GraphParts {
  createContext: () => AudioContext;
  createAudio: () => HTMLAudioElement;
  /** The target of `pointerdown` and `keydown`. */
  page: EventTarget;
}

interface Voice {
  track: MediaStreamTrack;
  audio: HTMLAudioElement;
  source: MediaStreamAudioSourceNode;
  meter: AnalyserNode;
  panner: PannerNode;
  range: GainNode;
  place: AudioPoint;
  gain: number;
}

function toDb(power: number): number {
  return power > 0 ? Math.max(10 * Math.log10(power), SILENT_DB) : SILENT_DB;
}

function earPower(ear: AnalyserNode, sampleRate: number): { band: number; total: number } {
  const bins = new Float32Array(ear.frequencyBinCount);
  ear.getFloatFrequencyData(bins);
  let band = 0;
  let total = 0;
  bins.forEach((db, i) => {
    const power = 10 ** (db / 10);
    const hz = (i * sampleRate) / ear.fftSize;
    total += power;
    if (hz >= SHADOW_BAND_HZ[0] && hz < SHADOW_BAND_HZ[1]) band += power;
  });
  return { band, total };
}

/** Plays each voice from its place around the listener: source, HRTF panner, range gain, then the master. */
export class SpatialGraph {
  private readonly parts: GraphParts;
  private readonly context: AudioContext;
  private readonly master: GainNode;
  private readonly ears: [AnalyserNode, AnalyserNode] | null;
  private readonly voices = new Map<string, Voice>();
  /** Measures this person's own microphone, and plays nothing. */
  private own: Pick<Voice, "source" | "meter"> | null = null;
  private readonly samples = new Float32Array(METER_SAMPLES);
  /** The last target of each param, so an unchanged target schedules nothing. */
  private readonly targets = new WeakMap<AudioParam, number>();
  private listener: AudioPoint = { x: 0, y: 0, z: 0 };
  private facing: number | null = null;

  /** Make it inside a click, because browsers start audio only after a gesture. */
  constructor(parts: GraphParts, debug: boolean) {
    this.parts = parts;
    this.context = parts.createContext();
    this.master = this.context.createGain();
    this.master.connect(this.context.destination);
    this.ears = debug ? this.addProbe() : null;
    // The first HRTF panner starts loading the browser's HRTF data, before the first voice needs it.
    this.context.createPanner().panningModel = "HRTF";
    this.turn(0);
    parts.page.addEventListener("pointerdown", this.wake);
    parts.page.addEventListener("keydown", this.wake);
    this.wake();
  }

  /** The peers whose voices play now. */
  get peers(): string[] {
    return [...this.voices.keys()];
  }

  /** Adds a voice in silence. `place` then moves it and turns it up. A second track of a peer replaces the first. */
  add(peerId: string, track: MediaStreamTrack, reference: number): void {
    this.remove(peerId);
    const stream = new MediaStream([track]);
    // Chromium plays a remote stream through Web Audio only while a media element holds it.
    const audio = this.parts.createAudio();
    audio.muted = true;
    audio.srcObject = stream;
    const panner = this.context.createPanner();
    panner.panningModel = "HRTF";
    panner.distanceModel = "inverse";
    panner.refDistance = reference;
    panner.rolloffFactor = 1;
    const range = this.context.createGain();
    range.gain.value = 0;
    const source = this.context.createMediaStreamSource(stream);
    source.connect(panner).connect(range).connect(this.master);
    const meter = this.addMeter(source);
    this.voices.set(peerId, { track, audio, source, meter, panner, range, place: { x: 0, y: 0, z: 0 }, gain: 0 });
    void audio.play().catch(() => undefined);
  }

  /** Measures this microphone from now on, in place of an earlier one. */
  measureOwn(track: MediaStreamTrack): void {
    this.own?.source.disconnect();
    this.own = null;
    try {
      const source = this.context.createMediaStreamSource(new MediaStream([track]));
      this.own = { source, meter: this.addMeter(source) };
    } catch {
      // Firefox refuses a microphone whose sample rate differs from that of the audio output. Voice works without the meter.
    }
  }

  /** How loud a voice is at its source, from 0 to 1, whatever the distance. `null` when nothing measures it. */
  level(peerId: string): number | null {
    return this.read(this.voices.get(peerId)?.meter);
  }

  ownLevel(): number | null {
    return this.read(this.own?.meter);
  }

  /** With a track, it removes the voice only if it still plays that track. */
  remove(peerId: string, track?: MediaStreamTrack): void {
    const voice = this.voices.get(peerId);
    if (!voice || (track && voice.track !== track)) return;
    this.voices.delete(peerId);
    voice.source.disconnect();
    voice.panner.disconnect();
    voice.range.disconnect();
    voice.audio.srcObject = null;
  }

  clear(): void {
    for (const peerId of this.peers) this.remove(peerId);
  }

  /** Glides the listener, each voice, and each volume to where they belong now. A voice with no known place is silent. */
  place(own: Place, placeOf: (peerId: string) => Place | undefined, distances: Distances): void {
    if (own.position) {
      this.listener = audioPosition(own.position);
      this.placeListener(this.listener);
    }
    this.turn(own.facing ?? 0);
    for (const [peerId, voice] of this.voices) {
      const { position = null, facing } = placeOf(peerId) ?? {};
      const distance = distanceBetween(own.position, position);
      voice.gain = !own.position || !position || distance === null ? 0 : rangeGain(distance, distances) * facingGain(position, facing, own.position);
      this.glide(voice.range.gain, voice.gain);
      if (!position) continue;
      voice.place = audioPosition(position);
      this.move(voice.panner.positionX, voice.place.x);
      this.move(voice.panner.positionY, voice.place.y);
      this.move(voice.panner.positionZ, voice.place.z);
    }
  }

  /** For tests: where the listener and each voice are heading. */
  aims(): SpatialTargets {
    return { listener: this.listener, voices: [...this.voices].map(([peerId, { place, gain }]) => ({ peerId, gain, ...place })) };
  }

  /** For tests: the level at each ear. */
  levels(): EarLevels {
    if (!this.ears) return { left: SILENT_DB, right: SILENT_DB, total: SILENT_DB };
    const [left, right] = this.ears.map((ear) => earPower(ear, this.context.sampleRate)) as [ReturnType<typeof earPower>, ReturnType<typeof earPower>];
    return { left: toDb(left.band), right: toDb(right.band), total: toDb(left.total + right.total) };
  }

  close(): void {
    this.parts.page.removeEventListener("pointerdown", this.wake);
    this.parts.page.removeEventListener("keydown", this.wake);
    this.clear();
    this.own?.source.disconnect();
    void this.context.close().catch(() => undefined);
  }

  // A browser can suspend the audio, such as after a phone call. The next gesture starts it again.
  private readonly wake = (): void => {
    if (this.context.state === "running") return;
    void this.context.resume().catch(() => undefined);
    for (const { audio } of this.voices.values()) void audio.play().catch(() => undefined);
  };

  private addMeter(source: AudioNode): AnalyserNode {
    const meter = this.context.createAnalyser();
    meter.fftSize = METER_SAMPLES;
    source.connect(meter);
    return meter;
  }

  private read(meter: AnalyserNode | undefined): number | null {
    if (!meter) return null;
    meter.getFloatTimeDomainData(this.samples);
    const power = this.samples.reduce((sum, sample) => sum + sample * sample, 0) / METER_SAMPLES;
    const [quiet, loud] = METER_DB;
    return Math.min(1, Math.max(0, (toDb(power) - quiet) / (loud - quiet)));
  }

  private addProbe(): [AnalyserNode, AnalyserNode] {
    const splitter = this.context.createChannelSplitter(2);
    this.master.connect(splitter);
    const ears: [AnalyserNode, AnalyserNode] = [this.context.createAnalyser(), this.context.createAnalyser()];
    ears.forEach((ear, channel) => {
      ear.fftSize = 8192;
      // Each read then shows the current sound only, with no blend of earlier reads.
      ear.smoothingTimeConstant = 0;
      splitter.connect(ear, channel);
    });
    return ears;
  }

  /** Turns the listener's ears, with +y up. 0 faces up the page. Firefox lacks the orientation AudioParams, so it uses `setOrientation`. */
  private turn(facing: number): void {
    if (facing === this.facing) return;
    this.facing = facing;
    const { listener } = this.context;
    const { x, z } = audioPosition(facingVector(facing));
    if (!listener.forwardX) {
      listener.setOrientation(x, 0, z, 0, 1, 0);
      return;
    }
    this.move(listener.forwardX, x);
    this.move(listener.forwardY, 0);
    this.move(listener.forwardZ, z);
    this.move(listener.upX, 0);
    this.move(listener.upY, 1);
    this.move(listener.upZ, 0);
  }

  /** Firefox lacks the position AudioParams of the listener, so it jumps with `setPosition`. */
  private placeListener(point: AudioPoint): void {
    const { listener } = this.context;
    if (!listener.positionX) {
      listener.setPosition(point.x, point.y, point.z);
      return;
    }
    this.move(listener.positionX, point.x);
    this.move(listener.positionY, point.y);
    this.move(listener.positionZ, point.z);
  }

  /** A place jumps to its first target, so a new voice doesn't sweep in from the origin. */
  private move(param: AudioParam, value: number): void {
    if (this.targets.has(param)) return this.glide(param, value);
    this.targets.set(param, value);
    param.value = value;
  }

  private glide(param: AudioParam, value: number): void {
    if (this.targets.get(param) === value) return;
    this.targets.set(param, value);
    const now = this.context.currentTime;
    // Hold the value where it is now, then glide from there to the new target.
    if (typeof param.cancelAndHoldAtTime === "function") param.cancelAndHoldAtTime(now);
    else param.cancelScheduledValues(now);
    param.setTargetAtTime(value, now, GLIDE);
  }
}
