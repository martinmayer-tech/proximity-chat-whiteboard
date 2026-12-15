---
title: "Discovery - 0000038-editor-text-on-board-switch"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000038-editor-text-on-board-switch

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-four shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 47` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.44.0`. `canvas-web` is at `0.25.0`.
- Constraining ADRs (unless superseded): ADR-0026 (merged note text edits), ADR-0036 (editor input rules), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - Typing in the note editor and then changing the board hash throws the typed text away. The page destroys the document before the board view closes the editor.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
