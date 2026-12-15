---
title: "Discovery - 0000051-cursor-over-overlays"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000051-cursor-over-overlays

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-six shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 49` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.46.0`. `canvas-web` is at `0.27.0`.
- Constraining ADRs (unless superseded): ADR-0036 (editor input rules) and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - A cursor over the note editor or delete button vanishes for others. The voice listener jumps to the view centre.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
