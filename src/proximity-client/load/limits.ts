interface Limit {
  label: string;
  unit: string;
  limit: number;
  /** The number must reach the limit. Without it, the number must stay within it. */
  atLeast?: boolean;
}

/** They leave room for a busy runner with 4 cores. The first one is the target of the plan. */
const limits = {
  firstSound: { label: "first sound, 95th percentile", unit: "ms", limit: 3000 },
  allVoices: { label: "all voices, 95th percentile", unit: "ms", limit: 5000 },
  missingVoices: { label: "missing voices before the leave", unit: "", limit: 0 },
  missingAfterLeave: { label: "missing voices after the leave", unit: "", limit: 0 },
  missingAtEnd: { label: "missing voices after the return", unit: "", limit: 0 },
  silentWindows: { label: "silent windows of a voice", unit: "", limit: 0 },
  packets: { label: "packets of the slowest voice in 2 seconds", unit: "/s", limit: 45, atLeast: true },
  lost: { label: "lost packets of the worst voice", unit: "%", limit: 1 },
  concealed: { label: "concealed sound of the worst voice", unit: "%", limit: 2 },
  leave: { label: "everyone sees the leave", unit: "ms", limit: 1000 },
  comeBack: { label: "everyone hears the returned person", unit: "ms", limit: 5000 },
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

/** Compares each number with its limit. A number that nobody measured fails. */
export function judge(measured: Measured): Verdict[] {
  return (Object.entries(LIMITS) as [LimitName, Limit][]).map(([name, limit]) => {
    const value = measured[name];
    return { ...limit, name, value, ok: limit.atLeast ? value >= limit.limit : value <= limit.limit };
  });
}

/** With the machine this full, a bad number can come from the browsers and not from the servers. */
export function browsersWereBusy({ machineBusy, pageLag }: { machineBusy: number; pageLag: number }): boolean {
  return machineBusy > 0.9 || pageLag > 500;
}
