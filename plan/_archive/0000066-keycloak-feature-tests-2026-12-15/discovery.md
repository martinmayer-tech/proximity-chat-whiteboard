---
title: "Discovery - 0000066-keycloak-feature-tests"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000066-keycloak-feature-tests

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-one shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 55` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.51.0`. `canvas-web` is at `0.32.0`.
- Constraining ADRs (unless superseded): ADR-0007 (sign-in), ADR-0049 (offline copy per account), ADR-0056 (own-tab voice skip), ADR-0061 (agent token page), and ADR-0062 (this row).
- Pass 3 probes found these:
  - The `e2e:auth` suite covers sign-in, sign-out, and signed-in cursors only.
  - Four signed-in features have no test against a real Keycloak.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
