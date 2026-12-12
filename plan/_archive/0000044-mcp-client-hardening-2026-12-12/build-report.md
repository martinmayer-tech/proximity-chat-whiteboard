# Build report - 0000044-mcp-client-hardening

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 29 | 0 |
| P1 Plan | 0 | primary | 0 | 45 | 0 |
| P2 Implement | 0 | primary | 2 | 121 | 0 |
| P3 Validate and Accept | 0 | primary | 3 | 220 | 0 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Three units touched `agent-mcp` in turn.
- The validation clean clone ran in the background while the stdio probe reran.

## Self-corrections

Self-corrections: 3.

- `tools.ts` first declared the waiting list with `let`. A `const` replaced it before the lint run.
- `architecture-overview.md` passed its word limit twice. Avoidable by counting words first.
- The first clean clone failed with PostgreSQL down after a worker restart. A cluster start and a loopback `trust` rule restored the test database.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: none.
- P3: run `pg_isready` before each clean clone.
- P4: none.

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
