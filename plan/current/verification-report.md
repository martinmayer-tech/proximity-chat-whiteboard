---
title: "Verification Report - 0000045-startup-settings"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000045-startup-settings

## What ran

- Vitest for `sync-server` with PostgreSQL, and for `canvas-web`.
- The real `sync-server` process with blank, non-numeric, and schemeless settings.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 blank defaults | Unit and process run | verified | `test-req-001-listen-settings.test.ts:5` passes. With blank `PORT` and `HOST`, `/healthz` on 127.0.0.1:1234 answered `ok` |
| REQ-001 | AC-2 bad port | Unit and process run | verified | `test-req-001-listen-settings.test.ts:11` passes. `PORT=abc` logged `invalid settings: PORT` and exited 1 |
| REQ-002 | AC-1 schemeless issuer | Unit and process run | verified | `test-req-002-issuer-settings.test.ts:14` passes. The process logged `invalid settings: OIDC_ISSUER` |
| REQ-002 | AC-2 trailing slash | Integration run | verified | `test-req-002-issuer-settings.test.ts:20` passes with a live issuer |
| REQ-003 | AC-1 blank build values | Unit run | verified | `test-req-003-build-settings.test.ts:6` passes |
| REQ-003 | AC-2 image sync URL | Unit run | verified | `test-req-003-build-settings.test.ts:14` passes. `Dockerfile:12` declares the argument |
