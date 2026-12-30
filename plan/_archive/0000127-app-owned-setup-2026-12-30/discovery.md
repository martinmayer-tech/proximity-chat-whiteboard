---
title: "Discovery - 0000127-app-owned-setup"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000127-app-owned-setup

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighty-six shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 117` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.88.0`.
- Constraining ADRs: ADR-0104 (shared server) and ADR-0106 (SDK file).
- Keycloak imports a realm file only when the realm doesn't exist, and fills in variables from its environment.
- Event Storming already keeps the secret of its client `sync-server-team` as a variable in its realm file.
- Repo instructions: None.
