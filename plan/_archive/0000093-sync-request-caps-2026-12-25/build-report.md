# Build report - 0000093-sync-request-caps

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 80 | 0 |
| P1 Plan | 0 | primary | 0 | 0 | 0 |
| P2 Implement | 0 | primary | 5 | 336 | 0 |
| P3 Validate and Accept | 0 | primary | 22 | 1328 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000093-sync-request-caps

**Run speed:** standard

## Parallelism

- The run took the light track. U1 to U3 ran inline in order, because U1 and U2 both edit `server.ts`.
- A draft PR ran CI while P3 wrote its records.

## Self-corrections

Self-corrections: 5.

- The first tests used `alpha`, which the board name check refuses. Avoidable: copy board names from an existing test.
- One unit test reused a socket that had reached its cap. Avoidable: use a fresh socket for each case.
- A requirement used a blocklist word. Avoidable: run `prose-check.mjs` before the first plan commit.
- The review found that agent tokens multiplied the person caps. Avoidable: list every identity type when a cap keys on people.
- The slow-reader test encoded up to 400 copies of a 160 KB board, and a CPU-bound test in a parallel worker timed out in CI. Avoidable: size load in a test to the smallest board that proves the check.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: `test-req-002-error-log` times out on this Mac, and passes in CI.

## Improvement suggestions

- P0: list every identity that reaches a hook, including agents and the anonymous id, before a cap design.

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
| content | inline | 2 | 0 |
| docs | inline | 1 | 0 |
