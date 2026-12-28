---
title: "Verification Report - 0000081-archive-retention"
summary: "Each acceptance criterion checked against PostgreSQL 16."
---
# Verification report - 0000081-archive-retention

## What ran

- The store against PostgreSQL 16, with a fresh database for each test.
- The sync server with PostgreSQL and a client that forces a reset (`test-req-003-history-archive.test.ts`).
- The delete statement alone, on 60 rows of 2 MiB each.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 bound | verified | 36 older rows on 12 days, then 5 resets, left 9 rows |
| REQ-001 | AC-2 earlier days | verified | A state from a year ago survived 20 resets in a row |
| REQ-001 | AC-3 isolation | verified | Another board kept its 6 rows. A reset that failed at the board store kept all 5 old rows and added none |

## Checks that can fail

- With days in the database's own time zone, the UTC test fails.
- Without the delete, the 3 tests for AC-1 and AC-2 fail.

## Speed

The delete removed 57 rows of 2 MiB in 26 ms. The reset has a 10-second limit.
