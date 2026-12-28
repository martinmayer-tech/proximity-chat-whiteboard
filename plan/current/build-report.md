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
