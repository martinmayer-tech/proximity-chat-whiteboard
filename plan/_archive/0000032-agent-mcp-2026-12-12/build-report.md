# Build report - 0000032-agent-mcp

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 6 | 409 | 0 |
| P1 Plan | 0 | primary | 0 | 54 | 0 |
| P2 Implement | 0 | primary | 4 | 283 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 105 | 0 |
| P4 Ship | 0 | primary | 0 | 22 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000032-agent-mcp

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 6 | 409 | 0 |
| P1 Plan | 0 | primary | 0 | 54 | 0 |
| P2 Implement | 0 | primary | 4 | 283 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 105 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.
- P0 includes the wait for the baseline clean clone.

## Parallelism

- The run took the standard track inline, with no subagent. Each unit built on the one before.
- The baseline and validation clean clones ran in the background.

## Self-corrections

Self-corrections: 6.

- The agent wrote the design confirmation line by hand. It removed the line and ran `confirm`.
- One criterion used the passive. One edit fixed it.
- The REQ-001 test indexed an array without a guard, and the type check refused it.
- The REQ-002 timing loop hit the rate cap of 20 requests per second. It now uses a fresh token.
- REQ-003 AC-1 saw no notes, because a board without a database lives only while held. A person now stays on it.
- Two index docs passed their word limits. Three edits cut them.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: note the server rate cap in the plan when tests make many calls.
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
| content | inline | 3 | 0 |
