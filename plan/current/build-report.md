# Build report - 0000072-board-soak-test

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 225 | 0 |
| P1 Plan | 0 | primary | 0 | 11 | 0 |
| P2 Implement | 0 | primary | 14 | 889 | 0 |
| P3 Validate and Accept | 0 | primary | 5 | 353 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. 3 units ran in turn.
- No background work overlapped. Each soak run held the foreground for 3 minutes.

## Self-corrections

Self-corrections: 2.

- The first soak ran clients in the test process, and its heap check failed on client documents. The agent moved the clients to a child process.
- The client module's entry guard also fired in the Vitest fork worker. The agent guarded on the entry path.

## Stops and rework

- Stops: none.
- Rework: one contradictory design change in P2, recorded in the build log.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: a design that measures memory could name what the measure covers.
- P1: none.
- P2: none.
- P3: none.
- P4: none.
