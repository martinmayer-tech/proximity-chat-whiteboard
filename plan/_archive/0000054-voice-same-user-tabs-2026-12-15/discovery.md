---
title: "Discovery - 0000054-voice-same-user-tabs"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000054-voice-same-user-tabs

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-five shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 48` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.45.0`. `canvas-web` is at `0.26.0`.
- Constraining ADRs (unless superseded): ADR-0047 (backlog clearance rows) and ADR-0055 (editor text on board switch).
- Pass 3 probes found these:
  - One person with two tabs on one board opens a voice call between the tabs. Each tab plays the person's own voice back.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
