---
title: "Discovery - 0000033-agent-token-page"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000033-agent-token-page

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 53` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.50.0`. `sync-server` is at `0.26.0` and `canvas-web` is at `0.31.0`.
- Constraining ADRs (unless superseded): ADR-0022 (agent tokens), ADR-0017 (content security policy), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - People issue and revoke agent tokens through HTTP routes only. `canvas-web` has no page for them.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
