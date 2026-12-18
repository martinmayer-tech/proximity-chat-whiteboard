---
title: "Verification Report - 0000072-board-soak-test"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000072-board-soak-test

## What ran

- The soak against local PostgreSQL 16 in a clean clone: 60 clients for 180 seconds.
- The soak at the top of the range: 100 clients for 60 seconds.
- Vitest for the soak settings and checks.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 convergence | Soak run | verified | `board-soak.test.ts:128` passes. 120 notes matched on all clients, and no socket closed |
| REQ-001 | AC-2 steady heap | Soak run | verified | `board-soak.test.ts:132` passes. Server heap went from 21.8 to 24.9 MiB, against 32 MiB allowed. An in-process first draft grew 1 MiB per second from client documents |
| REQ-001 | AC-3 steady stores | Soak run | verified | `board-soak.test.ts:135` passes. 18 stores, 0 failures, a store in each 30-second window, and the stored board matched |
| REQ-001 | Settings | Unit run | verified | `test-req-001-soak-settings.test.ts:6` to `:36` pass |
