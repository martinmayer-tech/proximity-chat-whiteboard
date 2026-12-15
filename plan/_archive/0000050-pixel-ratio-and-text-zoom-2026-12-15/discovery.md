---
title: "Discovery - 0000050-pixel-ratio-and-text-zoom"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000050-pixel-ratio-and-text-zoom

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-nine shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 52` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.49.0`. `canvas-web` is at `0.30.0`.
- Constraining ADRs (unless superseded): ADR-0014 (board view redraws) and ADR-0059 (note text overflow).
- Pass 3 probes found these:
  - The board keeps its first device pixel ratio, so browser zoom blurs it. Note text also blurs at high zoom.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
