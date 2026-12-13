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
