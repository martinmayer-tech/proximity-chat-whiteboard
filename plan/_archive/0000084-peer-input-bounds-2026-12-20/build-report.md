# Build report - 0000084-peer-input-bounds

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 88 | 0 |
| P1 Plan | 0 | primary | 5 | 348 | 0 |
| P2 Implement | 0 | primary | 15 | 911 | 0 |
| P3 Validate and Accept | 1 | primary | 4 | 298 | 0 |
| P4 Ship | 0 | primary | 0 | 53 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track. U1 to U3 ran inline in order, because U2 reuses the U1 limit.
- The `board-model` and `agent-mcp` mutation runs ran in parallel.
- In P3, one subagent reviewed security while the clean clone ran in the background.

## Self-corrections

Self-corrections: 3.

- The first baseline run lacked the browser path, so every e2e test failed in 1 ms. Avoidable: set `PW_CHROMIUM_PATH` in every background run.
- The streamed read first used a type that the Node library lacks, then needed a cast for lint. Avoidable: typecheck the reader shape first.
- A `.catch` arrow dropped `agent-mcp` function coverage under its floor. Avoidable: prefer `try` blocks over new arrows in small packages.

## Stops and rework

- Stops: none.
- Rework: P2 added tests and simplified two checks after Stryker named 5 survivors in the changed code.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P2: run Stryker on the touched package before the unit closes.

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
