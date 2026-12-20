---
title: "Verification Report - 0000084-peer-input-bounds"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000084-peer-input-bounds

## What ran

- The `board-model` and `agent-mcp` suites with the new tests for each requirement.
- Stryker on `board-model` and `agent-mcp`, before and after the survivor fixes.
- The `canvas-web` and `sync-server` suites, which consume the new limits, plus the 53 Playwright tests.
- A clean clone run of install, typecheck, lint, unit, e2e, and audit.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 long names and ids | Presence tests | verified | A 500-character name reads as 64 characters. A 129-character id gives no presence |
| REQ-001 | AC-1 surrogate cut | Presence tests | verified | A cut drops a trailing surrogate half and keeps a whole pair |
| REQ-001 | AC-2 far note positions | Note tests | verified | Writes past 1e9 throw `BoardModelError`. Reads skip the note |
| REQ-002 | AC-1 oversized body | Raw server sends 9 MiB | verified | `bad-response`. A body of exactly 8 MiB still parses |
| REQ-002 | AC-2 note past the limits | Raw server sends 7 bad notes | verified | Each gives `bad-response`. A note at every limit passes |
| REQ-001, REQ-002 | Mutation | Stryker | verified | `board-model` 93.63% (floor 93), `agent-mcp` 74.35% (floor 74) |
