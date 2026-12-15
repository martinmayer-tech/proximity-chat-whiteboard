/**
 * Times `run` over `calls` calls in each of `rounds` rounds, after one untimed warm-up round.
 * Returns the lowest average per call in milliseconds, so a runner pause in one round doesn't
 * fail a timing test (ADR-0040).
 */
export function bestAverage(run: (call: number) => void, calls: number, rounds: number, now: () => number = () => performance.now()): number {
  for (let call = 0; call < calls; call++) run(call);
  let best = Infinity;
  for (let round = 0; round < rounds; round++) {
    const started = now();
    for (let call = 0; call < calls; call++) run(call);
    best = Math.min(best, (now() - started) / calls);
  }
  return best;
}

/**
 * Reads up to `tries` times and returns the first read whose `measure` is within `limit`.
 * If no read is within it, returns the closest read, so the caller's check fails with it.
 * One slow read on a busy runner then doesn't fail a voice test (ADR-0048).
 */
export async function firstWithin<T>(read: () => Promise<T>, measure: (value: T) => number, limit: number, tries: number): Promise<{ value: T; measure: number }> {
  let best: { value: T; measure: number } | undefined;
  for (let attempt = 0; attempt < tries; attempt++) {
    const value = await read();
    const result = { value, measure: measure(value) };
    if (result.measure <= limit) return result;
    if (!best || result.measure < best.measure) best = result;
  }
  if (!best) throw new Error("firstWithin needs at least one try");
  return best;
}
