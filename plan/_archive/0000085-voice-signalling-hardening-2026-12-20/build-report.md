# Build report - 0000085-voice-signalling-hardening

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 94 | 0 |
| P1 Plan | 0 | primary | 1 | 63 | 0 |
| P2 Implement | 2 | primary | 13 | 811 | 0 |
| P3 Validate and Accept | 1 | primary | 5 | 300 | 0 |
| P4 Ship | 0 | primary | 0 | 34 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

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

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| content | inline | 3 | 0 |
