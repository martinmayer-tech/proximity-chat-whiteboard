---
title: "Discovery - 0000031-agent-api"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000031-agent-api

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixteen shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 17` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.16.0`. `sync-server` is at `0.12.0`.
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000030.
- Constraining ADRs (unless superseded): ADR-0005 (PostgreSQL store), ADR-0016 (size cap), and ADR-0022 (agent tokens).
- Component / data-ownership map (`docs/`): `sync-server` owns each board document. `board-model` defines the note functions that every writer uses.
- 0000030 gave agents scoped tokens on the Hocuspocus WebSocket. An agent then needs a Yjs client to read or edit notes.
- Hocuspocus 4.10 offers `openDirectConnection(name, context)`. Its `transact` edits a loaded document, and `disconnect` stores it.
- The Hocuspocus `onUpgrade` hook runs before its own upgrade. Throwing `undefined` there skips the Hocuspocus upgrade, so the server can take the socket itself.
- The size cap checks each update with `createSizeCap` in `beforeSync`. A direct connection edit skips `beforeSync`.
- `ws` 8.23.2 is in the lockfile as a `sync-server` dev dependency.
- Open backlog: 0000033 (token page in `canvas-web`), outside this row.
