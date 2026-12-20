import { z } from "zod";

const MIB = 1024 * 1024;

const schema = z.object({
  SOAK_CLIENTS: z.coerce.number().int().min(50).max(100).default(60),
  SOAK_SECONDS: z.coerce.number().int().min(30).max(1800).default(180),
});

export interface SoakSettings {
  clients: number;
  seconds: number;
}

/** Reads the soak size (ADR-0070). A bad value names its setting. */
export function soakSettings(env: Record<string, string | undefined>): SoakSettings {
  const result = schema.safeParse({ SOAK_CLIENTS: env.SOAK_CLIENTS || undefined, SOAK_SECONDS: env.SOAK_SECONDS || undefined });
  if (!result.success) throw new Error(`invalid soak settings: ${[...new Set(result.error.issues.map((issue) => String(issue.path[0])))].join(", ")}`);
  return { clients: result.data.SOAK_CLIENTS, seconds: result.data.SOAK_SECONDS };
}

/** The heap may grow 25% from the warm sample, or 32 MiB, whichever is larger (ADR-0070). */
export function growthAllowed(warmHeap: number): number {
  return Math.max(warmHeap * 0.25, 32 * MIB);
}

/** The indexes of each full window in [start, end) that holds no store time. */
export function windowsWithoutStore(storeTimes: number[], start: number, end: number, windowMs: number): number[] {
  const empty: number[] = [];
  for (let index = 0; start + (index + 1) * windowMs <= end; index++) {
    const from = start + index * windowMs;
    if (!storeTimes.some((time) => time >= from && time < from + windowMs)) empty.push(index);
  }
  return empty;
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** The last-quarter mean heap minus the second-quarter mean, so warm-up stays out (ADR-0078). */
export function heapDrift(samples: { heap: number }[]): number {
  const quarter = Math.floor(samples.length / 4);
  if (quarter === 0) return 0;
  const heaps = samples.map((sample) => sample.heap);
  return mean(heaps.slice(-quarter)) - mean(heaps.slice(quarter, quarter * 2));
}
