---
title: "Discovery - 0000087-unit-test-gaps"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000087-unit-test-gaps

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-nine shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main e29ff7c after PR 78` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.69.0`.
- Constraining ADRs: ADR-0024 (agent-mcp), ADR-0035 (settings), ADR-0007 (fail-closed auth), ADR-0081 (coverage gate), ADR-0082 (mutation), ADR-0080.
- V8 line coverage of the named files:
  - `canvas-web` `auth.ts`: 0%.
  - `canvas-web` `sync.ts`: 66.66%.
  - `sync-server` `main.ts`: 0%. It runs startup at import, so a test can't load it.
  - `agent-mcp` `main.ts`: 0%. It also runs at import.
  - `board-model` `signal.ts`: 100% lines. That roadmap item needs no work.
- The App CI `unit` job already starts PostgreSQL 16 and sets `TEST_DATABASE_URL`. That roadmap item needs no work.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None serves this row. Left.
- Repo instructions: None.
