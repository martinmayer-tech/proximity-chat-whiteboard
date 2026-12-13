---
title: "Discovery - 0000059-outage-answers"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000059-outage-answers

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-one shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 33` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.31.0`. `sync-server` is at `0.20.0`, and `canvas-web` at `0.19.0`.
- Constraining ADRs (unless superseded): ADR-0007 (sign-in fails closed), ADR-0022 (agent tokens), ADR-0036 (editor input rules), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - The token check turns every error into `unauthorised`, including a key endpoint that answers 500. A Keycloak restart signs out each person who connects during it.
  - The agent routes turn a token store error into 401 `unauthorised` when PostgreSQL is down. The token routes answer 500 `internal` in the same outage.
  - The WebSocket refuses an agent with `unauthorised` when the token store fails.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
