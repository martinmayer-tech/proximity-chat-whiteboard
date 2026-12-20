---
title: "Discovery - 0000082-coverage-gate"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000082-coverage-gate

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-three shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main fd4ef75 after PR 72` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.63.0`.
- Constraining ADRs: ADR-0013 (one lint config), ADR-0080 (seventh goal rows).
- Probes found these:
  - No package can measure coverage. Vitest stops with `MISSING DEPENDENCY @vitest/coverage-v8`.
  - Vitest is 5.1.2 in every package.
  - `eslint.config.js` uses `tseslint.configs.recommended`, which has no type-aware rules.
  - A probe with `recommendedTypeChecked` found 134 problems. These include 47 `require-await`, 24 `no-unsafe-member-access`, 14 `only-throw-error`, and 1 `no-floating-promises`.
  - 3 problems are parse errors in `canvas-web` files that no tsconfig includes.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None serves this row. Left.
- Repo instructions: None.
