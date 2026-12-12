---
title: "Discovery - 0000024-voice-peer-cap"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000024-voice-peer-cap

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with nine shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 10` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.9.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007, 0000022, and 0000023.
- Constraining ADRs (unless superseded): ADR-0009 (mesh and offerer rule), ADR-0010 (HRTF panners), ADR-0011 (hearing radius and shared voice positions).
- Component / data-ownership map (`docs/`): `canvas-web` owns its link state in memory. Presence stays with `sync-server`.
- `VoiceMesh.syncPeers` in `src/canvas-web/src/voice.ts` links every voice peer within range. It has no cap.
- `onSignal` lets an answerer take an offer from any peer within the close radius.
- Each browser reads every voice peer's position from awareness, so it can rank peers for any client.
- Security finding S-501 stays open: a crowd in one place still makes a full mesh.
- Backlog 0000021 asks for a cap that keeps the nearest peers, with a symmetric order of distance, then client id.
- The first goal in the north star wants everyone to talk as one big group. The next goal asks that a crowd can't overload a browser.
