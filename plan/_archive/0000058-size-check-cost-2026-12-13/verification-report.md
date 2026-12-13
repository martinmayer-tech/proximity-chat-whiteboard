---
title: "Verification Report - 0000058-size-check-cost"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000058-size-check-cost

## What ran

- Vitest for `sync-server` with PostgreSQL, including the existing size cap tests.
- The pass 3 benchmark and the stall probe, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 keystrokes skip the measure | Unit run and probe | verified | `test-req-001-measure-rarely.test.ts:36` passes. The benchmark fell from 231 ms to 4.2 ms per check |
| REQ-001 | AC-2 cap still holds | Unit run | verified | `test-req-001-measure-rarely.test.ts:51` passes, and the earlier size cap tests pass |
