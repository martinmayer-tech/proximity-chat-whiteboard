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
