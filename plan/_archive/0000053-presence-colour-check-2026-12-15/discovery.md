---
title: "Discovery - 0000053-presence-colour-check"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000053-presence-colour-check

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 43` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.40.0`. `board-model` is at `0.11.0`.
- Constraining ADRs (unless superseded): ADR-0008 (stamped presence), ADR-0031 (awareness client ownership), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - `readPresence` accepts any colour string, such as `red;}`.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
