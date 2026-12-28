# Build report - 0000121-whiteboard-on-service

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 6 | 0 |
| P1 Plan | 0 | primary | 0 | 0 | 0 |
| P2 Implement | 6 | primary | 67 | 4073 | 2 |
| P3 Validate and Accept | 0 | primary | 0 | 7 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000121-whiteboard-on-service

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 6 | 0 |
| P1 Plan | 0 | primary | 0 | 0 | 0 |
| P2 Implement | 6 | primary | 67 | 4073 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 7 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- Four builders worked on the server, the page, the browser tests, and the stack at once.
- Two reviewers ran while the last builder finished.

## Self-corrections

Self-corrections: 3.

- Removals had no cap of their own on the board side, so one person could delay all of them. Avoidable: give each call to a shared service a cap per person.
- One test patched an object that WebKit can drop. Avoidable: patch prototypes in browser tests, as the old test did.
- The browser tests first had three time limits of 2 seconds in place of 1. The agent restored them, and they hold.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P2: tell a builder of moved tests to keep every number of the old test, and to prove a change to one.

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
| content | inline | 5 | 0 |
| docs | inline | 2 | 0 |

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

No dispatched units.
