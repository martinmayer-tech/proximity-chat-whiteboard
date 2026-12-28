---
title: "Discovery - 0000122-shared-server-deployment"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000122-shared-server-deployment

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighty-three shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 111` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.85.0`.
- Constraining ADRs: ADR-0100 (one service for all apps), ADR-0102 (sign-in and tickets), and ADR-0086 (hardened containers).
- A subagent read the server files of Event Storming, and tested relays here. `plan/current/server-notes.md` holds its notes.
- With only the public address in LiveKit, a relayed voice fails. It works once LiveKit also offers its own address and coturn allows that one address.
- The agent can't change the Event Storming repository or its server. The human runs the steps there.
- Repo instructions: None.
