---
title: "Discovery - 0000090-mutation-testing"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000090-mutation-testing

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-four shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main 076c59b after PR 73` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.64.0`.
- Constraining ADRs: ADR-0080 (seventh goal rows), ADR-0081 (coverage gate).
- The human asked for mutation testing on 2026-12-20, to show that unit tests catch faults.
- Probes found these:
  - The repo has no mutation tool.
  - `@stryker-mutator/core` and `@stryker-mutator/vitest-runner` 10.2.0 need Node 22 and Vitest 2 or later. The repo runs Node 22 and Vitest 5.1.2.
  - Line coverage: `board-model` 97.8%, `agent-mcp` 84.3%, `sync-server` 82.2%, `canvas-web` 52.1%.
  - `sync-server` has 1,993 source lines, and many of its tests start real servers.
  - `canvas-web` holds PixiJS and React files that only e2e tests reach.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None serves this row. Left.
- Repo instructions: None.
