---
title: "Discovery - 0000002-board-persistence"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000002-board-persistence

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ holds three components and plan/_archive/ holds 0000001` |
| Git pre-flight | `branch claude/determined-cray-gsbaps reset to origin/main at 78477fa after PR 1 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`docs/about.md`): `0.1.0`
- Prior features (`plan/_archive/`): 0000001-shared-canvas-skeleton, 11 DEC 2026, the shared infinite canvas walking skeleton.
- Constraining ADRs: ADR-0002 (workspace layout, `sync-server` owns each board document), ADR-0004 (host checks, CI builds images).
- Component and data-ownership map: `sync-server` owns board Yjs documents, in memory today. `board-model` defines the `notes` root. `canvas-web` holds a replica.
- Security report 0000001 S-005: no document size cap. It suggests a cap with persistence.
- Backlog: 0000011 to 0000015 open. None serves this row.
- Session tools: PostgreSQL 16.15 binaries at `/usr/lib/postgresql/16/bin`. No Docker daemon.
- Packages: `pg` 8.23.1, `@types/pg` 8.23.1, `@hocuspocus/extension-database` 4.10.0, `y-indexeddb` 9.0.12.
