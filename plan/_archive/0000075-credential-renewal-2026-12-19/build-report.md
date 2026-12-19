# Build report - 0000075-credential-renewal

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 99 | 0 |
| P1 Plan | 0 | primary | 0 | 14 | 0 |
| P2 Implement | 0 | primary | 12 | 738 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 53 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. 3 units ran in turn.
- The baseline came from the full suite of the prior run, on the same app code.

## Self-corrections

Self-corrections: 2.

- The AC-2 unit test expected a retry after expiry, which the design rules out. The agent moved the test's expiry later.
- The first long relay spec passed with renewal off. The agent made the spec open a new link after expiry.

## Stops and rework

- Stops: none.
- Rework: one cosmetic requirement change in P2, recorded in the build log.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: a negative run with the feature switched off showed the first spec proved nothing. Such a run could join the P2 checklist for timing features.
- P3: none.
- P4: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 | 2 | ok |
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
| Mid-pipeline design changes | 1 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| content | inline | 3 | 0 |
