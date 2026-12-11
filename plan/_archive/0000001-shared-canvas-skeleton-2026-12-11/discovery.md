---
title: "Discovery - 0000001-shared-canvas-skeleton"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000001-shared-canvas-skeleton

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `greenfield` |
| Detection signal | `src/ holds only README.md, and plan/_archive/ does not exist` |
| Git pre-flight | `branch claude/determined-cray-gsbaps. The remote has no main branch. The default branch is claude/determined-cray-gsbaps.` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Greenfield

- Repo instructions (`ravintio-overrides/instructions/`): None. The folder does not exist.
- Version baseline: `0.1.0`
- `product.yml`: absent. The `gate-write` hook blocks its write until the design exists.
- Baseline: no suite yet. The repo holds no application code or tests.
- Backlog: no open entries.
- Toolchain in the session: Node.js 22, pnpm 10, Docker 29.
- North-star notes cite ADR-0002 and ADR-0023 from a similar whiteboard. Neither exists in this repo's `docs/adr/`.
- Risk for P4: with no `main` on the remote, a PR into `main` has no base.
