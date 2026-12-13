---
title: "Verification Report - 0000057-durable-stores"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000057-durable-stores

## What ran

- Vitest for `sync-server` with PostgreSQL, using a store that fails on demand.
- The pass 3 outage and stop probes against a real PostgreSQL database, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 edit survives | Integration run and probe | verified | `test-req-001-store-retry.test.ts:23` passes. The outage probe now finds k2 stored after the last client left |
| REQ-001 | AC-2 JSON log | Integration run | verified | `test-req-001-store-retry.test.ts:37` passes |
| REQ-002 | AC-1 unstored boards | Integration run and probe | verified | `test-req-002-stop-result.test.ts:10` passes. The stop probe exits 1 and logs `boards not stored` |
| REQ-002 | AC-2 clean stop | Integration run | verified | `test-req-002-stop-result.test.ts:26` passes |
