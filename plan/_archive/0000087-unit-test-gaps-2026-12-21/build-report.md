# Build report - 0000087-unit-test-gaps

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 109 | 0 |
| P1 Plan | 0 | primary | 0 | 36 | 0 |
| P2 Implement | 3 | primary | 7 | 466 | 1 |
| P3 Validate and Accept | 1 | primary | 5 | 334 | 0 |
| P4 Ship | 0 | primary | 0 | 53 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000087-unit-test-gaps

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 109 | 0 |
| P1 Plan | 0 | primary | 0 | 36 | 0 |
| P2 Implement | 3 | primary | 7 | 466 | 1 |
| P3 Validate and Accept | 1 | primary | 5 | 334 | 0 |
| P4 Ship | 0 | primary | 0 | 53 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- U1, U2, and U3 ran as 3 parallel subagents.
- The agent logged the RED and GREEN marks after each unit ended. They do not prove a failing run.
- In P3, the clean clone run, a security subagent, and the `agent-mcp` mutation run ran side by side.

## Self-corrections

Self-corrections: 2.

- The P2 build-log lines carried a doubled timestamp. Avoidable: let `build-log-phase.mjs line` add the time.
- The shipped docs went over their word limits. Avoidable: count words before the edit.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P2: record parallel batches as subagents start, not at the phase close.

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
| content | inline | 1 | 0 |
| unclassified | unclassified | 3 | 0 |
