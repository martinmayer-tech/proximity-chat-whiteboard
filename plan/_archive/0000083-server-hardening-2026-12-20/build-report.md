# Build report - 0000083-server-hardening

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 120 | 0 |
| P1 Plan | 0 | primary | 0 | 31 | 0 |
| P2 Implement | 0 | primary | 15 | 906 | 0 |
| P3 Validate and Accept | 1 | primary | 5 | 310 | 0 |
| P4 Ship | 0 | primary | 0 | 36 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track. U1 to U4 ran inline in order, because each touched `server.ts`.
- In P3, one subagent reviewed security while the clean clone ran in the background.

## Self-corrections

Self-corrections: 3.

- `canvas-web` branch coverage fell to 54.78% against its 55% floor. Avoidable: run coverage after each `canvas-web` unit.
- The new close handler test passed a string where `SyncAuth` wants a token getter. Avoidable: typecheck before commit.
- The review found a reset flag lost on unload mid-store. Avoidable: test unload during each async state change in P2.

## Stops and rework

- Stops: none.
- Rework: P3 changed `history.ts` `forget` after the security review.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P2: add a coverage run to each unit's GREEN check.
- P3: start the security review at the P2 close, beside the full suite.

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
| content | inline | 4 | 0 |
