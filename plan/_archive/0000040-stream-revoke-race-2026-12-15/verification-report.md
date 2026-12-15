---
title: "Verification Report - 0000040-stream-revoke-race"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000040-stream-revoke-race

## What ran

- Vitest for every component, with a token store that revokes mid-upgrade.
- The full end-to-end suite.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 revoke mid-upgrade | Integration run | verified | `test-req-001-stream-recheck.test.ts:36` passes. Before the fix, the stream stayed open past 1 s |
| REQ-001 | AC-2 live token | Integration run | verified | `test-req-001-stream-recheck.test.ts:50` passes |
