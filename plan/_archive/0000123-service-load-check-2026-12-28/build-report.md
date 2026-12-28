# Build report - 0000123-service-load-check

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 1 | 0 |
| P1 Plan | 0 | primary | 0 | 25 | 0 |
| P2 Implement | 3 | primary | 41 | 2463 | 2 |
| P3 Validate and Accept | 0 | primary | 0 | 7 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000123-service-load-check

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 1 | 0 |
| P1 Plan | 0 | primary | 0 | 25 | 0 |
| P2 Implement | 3 | primary | 41 | 2463 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 7 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- Two builders worked on the check and the fixes at once.
- The prototype and the review ran while CI checked row 91.

## Self-corrections

Self-corrections: 1.

- The first limits came from this machine and failed on a slower CI machine. Avoidable: measure on a CI machine before setting a limit.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: bound the total memory of every store that a person can fill, not only the count of its entries.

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
| docs | inline | 1 | 0 |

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
