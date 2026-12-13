---
title: "Discovery - 0000060-token-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000060-token-checks

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-two shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 34` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.32.0`. `sync-server` is at `0.21.0`.
- Constraining ADRs (unless superseded): ADR-0022 (agent tokens), ADR-0023 (note routes), ADR-0041 (outage answers), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - A revoked agent token still writes a note when its request body arrives after the revoke.
  - A person token with no `exp` claim passes the check and never expires.
  - A revoke closes the agent's board with close code 1000, and the WebSocket stays open.
  - The token id path takes lowercase ids only, and a wrong method on it answers 404.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
