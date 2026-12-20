---
title: "Discovery - 0000085-voice-signalling-hardening"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000085-voice-signalling-hardening

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-seven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main 35a31ec after PR 76` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.67.0`.
- Constraining ADRs: ADR-0009 (voice mesh), ADR-0032 (link rebuild), ADR-0046 (pacer drop), ADR-0080.
- A subagent mapped `src/canvas-web/src/voice.ts`. It confirmed these gaps:
  - `onSignal` applies any answer. Nothing checks `signalingState`, so a stale answer reaches `setRemoteDescription`, and an empty catch hides the error.
  - `pendingCandidates` grows without limit while the remote description is unset.
  - A failed link closes and rebuilds at once. Nothing limits rebuilds per peer.
- `voice-fakes.ts` stubs `RTCPeerConnection`. The fake lacks `signalingState`.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None serves this row. Left.
- Repo instructions: None.
