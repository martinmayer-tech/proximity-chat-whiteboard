---
title: "Discovery - 0000004-live-named-cursors"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000004-live-named-cursors

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ holds three components and plan/_archive/ holds 0000001 to 0000003` |
| Git pre-flight | `branch claude/determined-cray-gsbaps reset to origin/main at 1186bac after PR 3 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.3.0`
- Prior features (`plan/_archive/`): 0000001-shared-canvas-skeleton, 0000002-board-persistence, and 0000003-oidc-sign-in, all 11 DEC 2026.
- Constraining ADRs: ADR-0002 (`sync-server` owns each board document), ADR-0006 (offline copy in IndexedDB), ADR-0007 (OIDC sign-in, user in the connection context).
- North-star notes: cursor positions fit the Yjs awareness protocol on the Hocuspocus connection. No store keeps awareness, so no table changes.
- `sync-server` keeps `{ userId, name }` in the connection context. With `AUTH_DISABLED=true`, every client is `{ userId: "anonymous", name: "Anonymous" }`.
- Hocuspocus 4.10 offers `beforeHandleAwareness`. It receives each decoded awareness state as a mutable map and the connection context. It can rewrite fields, drop states, or throw to reject the update.
- `canvas-web` tracks pointer events in `board-view.ts` and converts screen points to world points through `camera.ts`. Notes render as DOM elements in an overlay layer positioned by the camera.
- The provider exposes `provider.awareness`. No code uses it yet.
- Backlog: 0000011 to 0000017 open. 0000017 (sync-server docs for the auth flag order) touches `sync-server`, so this run can pull it in.
- Repo instructions: none.
