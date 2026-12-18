---
title: "Discovery - 0000073-browser-voice-load"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000073-browser-voice-load

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-seven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main 113f8a6 after PR 63` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.57.0`. `canvas-web` is at `0.37.0`.
- Constraining ADRs (unless superseded): ADR-0015 (link cap of 8), ADR-0046 (capped mesh), ADR-0067 (voice cap load in a unit test).
- Probes found these:
  - `test-req-002-capped-mesh.spec.ts` runs 4 real pages with a cap of 2 for a few seconds.
  - No test runs more than 4 real pages in voice at once.
  - Dev builds expose `window.__voice` with `peers`, `setLinkCap`, and `clientId`.
- Open backlog: none.
- Repo instructions: None.
