## Parallelism

- The run took the light track. U1 to U3 ran inline in order, because U1 and U2 both edit `voice.ts`.
- A subagent mapped the voice code in P0.
- The `canvas-web` mutation run ran in the background beside the U3 docs.
- In P3, one subagent reviewed security while the full suite ran.

## Self-corrections

Self-corrections: 3.

- A shell variable in `git add` blocked the first P0 commit. Avoidable: write literal paths from the start.
- The candidate drain needed a macrotask turn in its test. Avoidable: wait a full turn after any queue drain.
- The review found an offer flood outside the budget. Avoidable: list every path that rebuilds a link before the design.

## Stops and rework

- Stops: none.
- Rework: P2 counted fresh offers against the budget after the security review.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: list each code path that drives the resource a cap protects.
