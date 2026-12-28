---
title: "Discovery - 0000121-whiteboard-on-service"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000121-whiteboard-on-service

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighty-two shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 110` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.84.0`.
- Constraining ADRs: ADR-0100 and ADR-0102 (the service), ADR-0091 (people outside voice see who talks), ADR-0093 (board members).
- A subagent planned the move file by file. `plan/current/move-plan.md` holds its plan, which the units follow.
- A bare board id such as `-x` is no valid space name. The document name `board:{id}` always is.
- `oidc-client-ts` reads its session from `sessionStorage`, so a browser test can sign in with a token of a local issuer.
- Repo instructions: None.
