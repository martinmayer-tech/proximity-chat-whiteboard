---
title: "Discovery - 0000126-sdk-package"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000126-sdk-package

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighty-five shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 114` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.87.0`.
- Constraining ADRs: ADR-0100 (one service and one SDK) and ADR-0102 (the SDK's rules).
- `proximity-client` depends on `proximity-model` through `workspace:*`, which no other repository can resolve.
- `src/proximity-client/docs/scope.md` leaves a public npm package out of scope.
- Repo instructions: None.
