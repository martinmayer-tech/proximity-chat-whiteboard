# Build report - 0000095-board-membership

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 162 | 0 |
| P1 Plan | 0 | primary | 1 | 61 | 0 |
| P2 Implement | 1 | primary | 23 | 1387 | 0 |
| P3 Validate and Accept | 0 | primary | 9 | 580 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000095-board-membership

**Run speed:** standard

## Parallelism

- One reviewer read the security of the diff while the agent wrote the docs.
- The units ran in sequence, because each one needs the store of U1.

## Self-corrections

Self-corrections: 5.

- The first coverage run missed the `canvas-web` floor, because the new panel had only a browser test. Avoidable: write the unit test first.
- The review found 6 faults in the row's own code. Avoidable in part: the account cap needed the lock that agent tokens already use.
- The first clean clone missed the `sync-server` floors without PostgreSQL. Avoidable: run the suite once with no database before P3.
- A browser test raced its own reload. Avoidable: a new fragment needs no reload.
- A test pinned the nightly limit that the design changes. Not avoidable.

## Log corrections

- The agent marked U1, U2, and U3 green together. A note in the log says so, and the U3 mark now comes from a rerun in P3.
- The U1 red mark came before the first test run, and the store tests never failed first. The log says so.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P2: log each unit's marks when its tests run.
- P2: run the unit suite with and without PostgreSQL.
- P3: nobody knows why the nightly mutation run slowed from 55 to over 90 minutes. Check its next run.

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
| content | inline | 4 | 0 |
| docs | inline | 1 | 0 |
