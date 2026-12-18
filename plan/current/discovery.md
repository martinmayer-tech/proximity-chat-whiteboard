---
title: "Discovery - 0000072-board-soak-test"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000072-board-soak-test

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-six shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main 5d956bb after PR 62` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.56.0`. `sync-server` is at `0.29.0`.
- Constraining ADRs (unless superseded): ADR-0038 (PostgreSQL store), ADR-0067 (board load check).
- Probes found these:
  - `test-req-001-board-load.test.ts` runs 20 clients for a few seconds, with no memory or store checks.
  - `sync-server` stores a board 2 seconds after the last change, and at most 10 seconds after the first.
  - The CI `unit` job runs PostgreSQL 16 and sets `TEST_DATABASE_URL`. This host has PostgreSQL 16 binaries.
- Open backlog: none.
- Repo instructions: None.
