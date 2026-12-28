interface Limit {
  label: string;
  unit: string;
  limit: number;
  /** The limit on a full machine, for a number that depends on the browsers' own speed. The servers' numbers have none. */
  whenBusy?: number;
  /** The number must reach the limit. Without it, the number must stay within it. */
  atLeast?: boolean;
}

/**
 * The first one is the target of the plan. 20 people's browsers fill a CI runner with 4 cores, and then sound starts and
 * ends late in the page while the servers have time to spare. So six numbers have a second limit for a full machine.
 */
const limits = {
  firstSound: { label: "first sound, 95th percentile", unit: "ms", limit: 3000, whenBusy: 6000 },
  allVoices: { label: "all voices, 95th percentile", unit: "ms", limit: 5000, whenBusy: 10_000 },
  missingVoices: { label: "missing voices before the leave", unit: "", limit: 0 },
  missingAfterLeave: { label: "missing voices after the leave", unit: "", limit: 0 },
  missingAtEnd: { label: "missing voices after the return", unit: "", limit: 0 },
  silentWindows: { label: "silent windows of a voice", unit: "", limit: 0 },
  packets: { label: "packets of the slowest voice in 2 seconds", unit: "/s", limit: 45, whenBusy: 35, atLeast: true },
  lost: { label: "lost packets of the worst voice", unit: "%", limit: 1 },
  concealed: { label: "concealed sound of the worst voice", unit: "%", limit: 2, whenBusy: 10 },
  leave: { label: "everyone sees the leave", unit: "ms", limit: 1000, whenBusy: 3000 },
  comeBack: { label: "everyone hears the returned person", unit: "ms", limit: 5000, whenBusy: 10_000 },
  livekitCores: { label: "LiveKit processor", unit: "cores", limit: 1 },
  livekitMemory: { label: "LiveKit memory", unit: "MB", limit: 400 },
  serviceCores: { label: "proximity-server processor", unit: "cores", limit: 0.3 },
  serviceMemory: { label: "proximity-server memory", unit: "MB", limit: 200 },
} satisfies Record<string, Limit>;

export type LimitName = keyof typeof limits;
export const LIMITS: Record<LimitName, Limit> = limits;
export type Measured = Record<LimitName, number>;

export interface Verdict extends Limit {
  name: LimitName;
  value: number;
  ok: boolean;
}

/** Compares each number with its limit. A number that nobody measured fails. `busy` picks the limits of a full machine. */
export function judge(measured: Measured, busy = false): Verdict[] {
  return (Object.entries(LIMITS) as [LimitName, Limit][]).map(([name, entry]) => {
    const value = measured[name];
    const limit = busy ? (entry.whenBusy ?? entry.limit) : entry.limit;
    return { ...entry, limit, name, value, ok: entry.atLeast ? value >= limit : value <= limit };
  });
}

/** With the machine this full, a bad number can come from the browsers and not from the servers. */
export function browsersWereBusy({ machineBusy, pageLag }: { machineBusy: number; pageLag: number }): boolean {
  return machineBusy > 0.9 || pageLag > 500;
}
