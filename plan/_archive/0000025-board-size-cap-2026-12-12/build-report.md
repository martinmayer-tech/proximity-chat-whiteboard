# Build report - 0000025-board-size-cap

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 61 | 0 |
| P1 Plan | 0 | primary | 0 | 47 | 0 |
| P2 Implement | 0 | primary | 3 | 213 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 85 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000025-board-size-cap

## Parallelism

- The run took the light track. Every phase ran inline in the agent's own context, with no subagent.
- The baseline suite ran in the background during P0 and P1.

## Self-corrections

Self-corrections: 3.

- A requirement used a passive phrase. One edit fixed it.
- The refusal test waited for a socket close code. Hocuspocus 4 closes the document instead, so the test now reads the provider's close reason.
- The refusal test measured a new client after the writer closed, and the in-memory board had unloaded. A watcher client now stays connected.

## Stops and rework

- Stops: none.
- Rework: the design named code 4413 at the client. The build log, design, REQ-002, and ADR-0016 now record code 1000 with the reason.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: read the library's close path before the design names a client-side code.
- P1: none.
- P2: none.
- P3: none.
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
| content | inline | 2 | 0 |
