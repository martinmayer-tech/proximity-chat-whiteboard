---
title: "Verification Report - 0000085-voice-signalling-hardening"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000085-voice-signalling-hardening

## What ran

- The `canvas-web` suite with the new voice tests, on the fake peer connection.
- Stryker on `canvas-web`.
- The 53 Playwright tests, including the voice mesh suites.
- A clean clone run of install, typecheck, lint, unit, e2e, and audit.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 stale answer | Mesh tests | verified | A second answer and an unasked answer leave the remote description unchanged |
| REQ-001 | AC-2 candidate flood | Mesh test with 200 candidates | verified | The link applies 64 once the answer lands |
| REQ-002 | AC-1 flapping link | Mesh test with 4 failures | verified | 3 rebuilds, then no new link for 59 s |
| REQ-002 | AC-1 offer flood | Mesh test with 10 offers | verified | 3 rebuilds, and the current link stays open |
| REQ-002 | AC-2 window passes | Fake timers | verified | A fresh link opens at 60 s without an awareness change |
| REQ-002 | AC-2 fresh join | Mesh test | verified | A rejoin starts with a full budget |
| REQ-001, REQ-002 | Mutation | Stryker | verified | `canvas-web` 63.44%, floor raised to 63 |
