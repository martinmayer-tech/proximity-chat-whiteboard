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
