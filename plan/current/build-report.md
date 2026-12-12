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
