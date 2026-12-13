---
title: "Discovery - 0000063-zoomed-out-controls"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000063-zoomed-out-controls

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-five shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 37` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.35.0`. `canvas-web` is at `0.20.0`.
- Constraining ADRs (unless superseded): ADR-0019 (note delete), ADR-0036 (editor input rules), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - At zoom 0.1, a note is 20 by 15 pixels, and the 24 pixel delete button covers all of it.
  - A press meant to drag the selected note lands on the button and deletes the note, with no undo.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
