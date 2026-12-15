---
title: "Discovery - 0000040-stream-revoke-race"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000040-stream-revoke-race

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-two shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 45` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.42.0`. `sync-server` is at `0.24.0`.
- Constraining ADRs (unless superseded): ADR-0023 (agent event stream), ADR-0042 (token checks), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - A revoke between the stream's token check and its socket registration closes nothing. The stream stays open with a revoked token.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
