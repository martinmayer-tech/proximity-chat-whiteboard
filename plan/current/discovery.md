---
title: "Discovery - 0000022-workspace-eslint"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000022-workspace-eslint

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, based on origin/main after PR 8` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.7.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007, 2026-12-11, shared canvas to proximity range.
- Constraining ADRs (unless superseded): ADR-0012 (roadmap order), ADR-0004 (host checks without a Docker daemon).
- Component / data-ownership map (`docs/`): `board-model`, `sync-server`, and `canvas-web`. This feature owns no data.
- Workspace: pnpm 10 with TypeScript 5.9.3 in each component. No lint tool, config, or script exists.
- CI: `.github/workflows/app-ci.yml` runs type checks, unit tests, end-to-end tests, and a Compose smoke test. No lint step.
- Backlog: 0000014 asks for `eslint` with `typescript-eslint` at the root, a `lint` script, and a CI step.
- Baseline: the first clean-clone run failed on missing `node_modules`. The rerun adds `pnpm install --frozen-lockfile`.
