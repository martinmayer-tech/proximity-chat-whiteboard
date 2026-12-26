# Build report - 0000098-audit-fixes

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 9 | primary | 1 | 60 | 0 |
| P1 Plan | 0 | primary | 0 | 0 | 0 |
| P2 Implement | 4 | primary | 21 | 1301 | 0 |
| P3 Validate and Accept | 3 | primary | 30 | 1824 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000098-audit-fixes

**Run speed:** standard

## Parallelism

- 9 read-only audits ran side by side before the run.
- In P2, 4 subagents wrote units side by side, and the agent wrote U5 and U6.
- In P3, 2 reviewers ran beside a clean clone run. A third reviewer then checked the late fixes.

## Self-corrections

Self-corrections: 3.

- P3 reviews found 6 faults. Avoidable in part: a late answer to a timed-out offer was a known risk at the P2 close.
- The first timing comparison of the voice code counted failed server starts as slow runs. Avoidable: print the error of each run.
- The run began on `main` at 0.70.0, two versions behind. Avoidable: fetch `origin/main` before the run starts.

## Stops and rework

- Stops: none.
- Rework: the voice timeout changed from a rebuild to a repeated offer.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: fetch `origin/main`, and list open PRs, before `run-start.mjs`.
- P3: run the clean clone after the reviews end, with nothing beside it.
- P3: the 8-page voice load test runs close to its time limit on a slow machine.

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
| unclassified | unclassified | 4 | 0 |
