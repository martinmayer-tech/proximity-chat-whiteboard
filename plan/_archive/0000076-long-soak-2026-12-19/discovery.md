---
title: "Discovery - 0000076-long-soak"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000076-long-soak

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main 52fa4e3 after PR 67` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.60.0`. `sync-server` holds the soak.
- Constraining ADRs (unless superseded): ADR-0070 (board soak), ADR-0072 (fifth goal rows).
- Probes found these:
  - `soakSettings` reads `SOAK_CLIENTS` (50 to 100) and `SOAK_SECONDS` (30 to 1800).
  - The soak test timeout is the run length plus 120 seconds.
  - CI runs the soak at 60 clients for 3 minutes in the unit job.
- Open backlog: none.
- Repo instructions: None.
