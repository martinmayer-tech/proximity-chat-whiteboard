---
title: "Verification Report - 0000083-server-hardening"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000083-server-hardening

## What ran

- The `sync-server` suite against PostgreSQL 16, with the new tests for each requirement.
- The `canvas-web` unit suite and the 53 Playwright tests.
- A clean clone run of install, typecheck, lint, unit, e2e, and audit.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 edit during a reset | Test drives the edit route mid-reset | verified | 409 `board-reset`, and the document stays unchanged |
| REQ-001 | AC-2 refused edit keeps the estimate | Test drives an oversized edit | verified | 413 `board-too-large`, and the size estimate stays the same |
| REQ-002 | AC-1 socket closes at expiry | Agent socket, event stream, and a 2 s person token | verified | Each closes with 4401 `token-expired` |
| REQ-002 | AC-2 page reconnects | Close handler tests with a stand-in provider | verified | `token-expired` renews once and keeps the offline copy. No reset banner shows |
| REQ-003 | AC-1 pool timeouts | Test reads `POOL_SETTINGS` | verified | Pool of 5, 5 s connect wait, 10 s query limit |
| REQ-003 | AC-2 relay needs auth | Settings tests | verified | Auth off with `TURN_SECRET` stops startup, unless `TURN_WITHOUT_AUTH=true` |
| REQ-003 | AC-3 per-board state ends | History test after unload | verified | `tracked()` reports no board once the document unloads |
