---
title: "Discovery - 0000039-page-mode-wheel-zoom"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000039-page-mode-wheel-zoom

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-seven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 50` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.47.0`. `canvas-web` is at `0.28.0`.
- Constraining ADRs (unless superseded): ADR-0047 (backlog clearance rows) and ADR-0057 (cursor over overlays).
- Pass 3 probes found these:
  - A wheel event in page mode carries a delta near 1. The board zooms by about one hundredth of a step.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
