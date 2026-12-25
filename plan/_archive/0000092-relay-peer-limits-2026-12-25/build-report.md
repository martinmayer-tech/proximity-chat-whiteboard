# Build report - 0000092-relay-peer-limits

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 4 | 240 | 0 |
| P1 Plan | 0 | primary | 0 | 30 | 0 |
| P2 Implement | 0 | primary | 10 | 626 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 48 | 0 |
| P4 Ship | 0 | primary | 0 | 1 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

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
