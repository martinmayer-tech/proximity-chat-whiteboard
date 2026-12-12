# Build report - 0000045-startup-settings

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 36 | 0 |
| P1 Plan | 0 | primary | 0 | 47 | 0 |
| P2 Implement | 0 | primary | 4 | 254 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 158 | 0 |
| P4 Ship | 0 | primary | 0 | 24 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000045-startup-settings

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 36 | 0 |
| P1 Plan | 0 | primary | 0 | 47 | 0 |
| P2 Implement | 0 | primary | 4 | 254 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 158 | 0 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Three units touched `sync-server` and `canvas-web` in turn.
- The validation clean clone ran in the background while the agent wrote the security report.

## Self-corrections

Self-corrections: 3.

- Refusing port 0 broke the startup tests that ask for a free port. The plan, the ADR, and the listen test changed to a non-numeric port.
- The shared docs passed their word limits. Shorter rows fixed them.
- The contract said the server drops one trailing slash. The code drops every one, so the contract changed.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: search existing tests for a value before the plan refuses it.
- P2: none.
- P3: none.
- P4: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 1 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| content | inline | 3 | 0 |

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
