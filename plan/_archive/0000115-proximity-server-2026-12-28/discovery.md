---
title: "Discovery - 0000115-proximity-server"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000115-proximity-server

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighty-one shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 109` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.83.0`.
- Constraining ADRs: ADR-0100 (the service), ADR-0101 (the rules), ADR-0007 and ADR-0041 (token checks), ADR-0086 (hardened containers).
- The human asked for speed and several subagents, so this row now holds rows 84 to 89. Parts with no shared file run at the same time.
- The parts build against `plan/current/service-contract.md`.
- A trial of Keycloak 26.4: a realm file that adds a client scope loses every built-in scope. So each client gets its own audience mapper.
- The same trial: Keycloak starts with an open door if a client secret in the realm file has no value. So Compose must refuse an empty one.
- A trial of LiveKit 1.14.1: with token revocation on, a removed person's old and refreshed tokens both fail.
- Event Storming keeps its realm file in its own repository, so its part stays on its own roadmap.
- Repo instructions: None.
