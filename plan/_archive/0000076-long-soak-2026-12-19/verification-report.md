---
title: "Verification Report - 0000076-long-soak"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000076-long-soak

## What ran

- The board soak on this host at 100 clients for 600 seconds against PostgreSQL 16.
- Vitest for the workflow job settings.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 own CI job | Unit run | verified | `test-req-001-long-soak-job.test.ts:16` passes. The `long-soak` job has PostgreSQL, 100 clients, 600 seconds, and a 20-minute limit |
| REQ-001 | AC-2 long soak passes | Soak run | verified | 29,938 edits, 60 stores, 0 failures. Heap went from 22.9 to 36.9 MiB, within the 32 MiB bound |
