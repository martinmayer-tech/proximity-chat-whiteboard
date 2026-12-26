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
