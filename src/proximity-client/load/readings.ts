/** What one person's receiver counted for one voice so far. */
export interface VoiceReading {
  peerId: string;
  packets: number;
  lost: number;
  /** Samples that the browser made up, because the real ones came late or never. */
  concealed: number;
  samples: number;
  energy: number;
}

/** What one person's connections counted so far. */
export interface PersonReading {
  at: number;
  bytesIn: number;
  bytesOut: number;
  voices: VoiceReading[];
}

/** The readings of everyone at about one time, by name. */
export type Snapshot = Record<string, PersonReading>;

export interface Summary {
  pairs: number;
  /** Of the slowest voice in the slowest window. A steady voice sends 50. */
  packetsPerSecond: number;
  /** Of the worst pair. */
  lostPercent: number;
  /** Of the worst pair. */
  concealedPercent: number;
  /** The windows in which a voice brought no sound. */
  silentWindows: number;
  /** The median person's traffic. */
  kbitIn: number;
  kbitOut: number;
}

/** Nearest rank. NaN for no values, so a limit on it fails. */
export function percentile(values: number[], share: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)] ?? NaN;
}

/** The fewest voices that any of these people had in any reading. */
export function fewestVoices(snapshots: Snapshot[], names: string[]): number {
  return Math.min(...snapshots.flatMap((snapshot) => names.map((name) => snapshot[name]?.voices.length ?? 0)));
}

const percent = (part: number, whole: number): number => (whole > 0 ? (100 * part) / whole : 0);

/** Compares each reading with the one before it. A pair counts while both readings hold it. */
export function summarise(snapshots: Snapshot[], names: string[]): Summary {
  const pairs = new Map<string, { packets: number; lost: number; concealed: number; samples: number }>();
  const rates: number[] = [];
  const kbitIn: number[] = [];
  const kbitOut: number[] = [];
  let silentWindows = 0;
  for (const [index, after] of snapshots.entries()) {
    const before = snapshots[index - 1];
    if (!before) continue;
    for (const name of names) {
      const [from, to] = [before[name], after[name]];
      if (!from || !to) continue;
      const seconds = (to.at - from.at) / 1000;
      // The counters start at zero again with a new connection.
      if (to.bytesIn >= from.bytesIn && to.bytesOut >= from.bytesOut) {
        kbitIn.push(((to.bytesIn - from.bytesIn) * 8) / 1000 / seconds);
        kbitOut.push(((to.bytesOut - from.bytesOut) * 8) / 1000 / seconds);
      }
      for (const voice of to.voices) {
        const earlier = from.voices.find(({ peerId }) => peerId === voice.peerId);
        if (!earlier || voice.packets < earlier.packets) continue;
        const key = `${name} hears ${voice.peerId}`;
        const sum = pairs.get(key) ?? { packets: 0, lost: 0, concealed: 0, samples: 0 };
        sum.packets += voice.packets - earlier.packets;
        sum.lost += voice.lost - earlier.lost;
        sum.concealed += voice.concealed - earlier.concealed;
        sum.samples += voice.samples - earlier.samples;
        pairs.set(key, sum);
        rates.push((voice.packets - earlier.packets) / seconds);
        if (!(voice.energy > earlier.energy)) silentWindows++;
      }
    }
  }
  const sums = [...pairs.values()];
  return {
    pairs: sums.length,
    packetsPerSecond: rates.length > 0 ? Math.min(...rates) : 0,
    lostPercent: Math.max(0, ...sums.map(({ lost, packets }) => percent(lost, lost + packets))),
    concealedPercent: Math.max(0, ...sums.map(({ concealed, samples }) => percent(concealed, samples))),
    silentWindows,
    kbitIn: percentile(kbitIn, 0.5),
    kbitOut: percentile(kbitOut, 0.5),
  };
}
