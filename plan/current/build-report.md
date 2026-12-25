# Build report - 0000092-relay-peer-limits

**Run speed:** standard

## Parallelism

- The run took the light track. U1 to U3 ran inline in order, because U2 tests the relay that U1 configures.
- A draft PR ran the relay check in CI while P3 wrote its records.

## Self-corrections

Self-corrections: 3.

- Strict index checks refused two array reads in the TURN client. Avoidable: read bytes with `readUInt8` from the start.
- Three docs went over their word limits. Avoidable: run `docs-check.mjs check --staged` before the first docs commit.
- The draft PR body carried the host footer, which a `feat/` branch refuses. Avoidable: write no attribution line on a `feat/` branch.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: `test-req-002-error-log` times out on this Mac, and passes in CI.

## Improvement suggestions

- P2: run a config change that CI alone can test in a draft PR first, so P3 reads a real result.
