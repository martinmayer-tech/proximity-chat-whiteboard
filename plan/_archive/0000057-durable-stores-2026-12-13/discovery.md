---
title: "Discovery - 0000057-durable-stores"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000057-durable-stores

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-eight shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 30` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.28.0`. `sync-server` is at `0.18.0`.
- Constraining ADRs (unless superseded): ADR-0005 (board storage), ADR-0030 (size cap), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - Hocuspocus 4.10 keeps a board in memory after a failed store, but it retries only inside `destroy()`. When the last client leaves, the unload drops the failed store, and the edit is gone after PostgreSQL returns.
  - A stop during an outage logs a plain-text line from Hocuspocus, drops the unstored edit, and exits 0.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
