---
title: "Discovery - 0000036-voice-link-recovery"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000036-voice-link-recovery

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-three shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 25` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.23.0`. `canvas-web` is at `0.15.1`.
- Constraining ADRs (unless superseded): ADR-0009 (signal relay, 60 a second), ADR-0011 (range mesh), ADR-0015 (8 links), and ADR-0028 (hunt rows).
- Pass 1 code reading in `src/canvas-web/src/voice.ts` found these:
  - `join` awaits the microphone. A `leave` during that wait sets the status to off, and then `join` carries on. The microphone stays on.
  - No handler acts on a link whose `connectionState` turns `failed`. The link stays dead until the person leaves and joins.
  - `sendOffer` runs with `void` and no catch. A closed connection rejects `createOffer`, and the rejection goes unhandled.
- Pass 2 probes found these:
  - Chromium gives one offer and several candidates per link. With 7 candidates a link, 8 links send 72 signals in the first second. The relay drops 12 of them as `rate-limited`.
  - The provider's `pagehide` handler removes the own awareness state. After a return from the back-forward cache, the local state stays null. Voice reads `on`, and no cursor or voice state publishes again.
- `setLocalStateField` does nothing while the local state is null.
- Open backlog: 0000033, 0000037 to 0000040, and 0000047 to 0000054. Backlog 0000054 (the same user in two tabs) stays apart.
