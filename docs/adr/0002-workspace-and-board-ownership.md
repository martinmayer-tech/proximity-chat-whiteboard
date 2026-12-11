---
title: "ADR 0002: Workspace layout and board data ownership"
summary: "Three components in one pnpm workspace. sync-server owns each board document, and board-model defines its schema."
status: "accepted"
component: "sync-server"
version: "0.1.0"
---
# ADR-0002 - Workspace layout and board data ownership

**Feature:** 0000001-shared-canvas-skeleton
**Component:** sync-server
**Decided by:** agent
**Date:** 2026-12-11T00:09:01Z

## Context

The north star fixes the stack and names `canvas-web`, `board-model`, and `sync-server`. It states that `sync-server` owns each canvas as one Yjs document. The repo needs a layout, a schema owner, and a document naming rule that every component shares.

## Decision

- One pnpm workspace with packages under `src/{component-id}/`.
- `board-model` defines the `notes` root and the only functions that write it. It owns no stored data.
- `sync-server` owns each board Yjs document. The document name is `board:{id}`, where `{id}` matches `[a-z0-9-]{1,64}`.
- `canvas-web` holds a replica through `@hocuspocus/provider` and writes only through `board-model`.
- TypeScript 5.9 with project references. TypeScript 7 is new, and its tool support is not yet settled.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Packages under `packages/` and `apps/` | Common pnpm layout | The pack expects components under `src/` | Breaks the pack layout |
| Schema inside `canvas-web` | Fewer packages | `sync-server` and later agents need the schema too | The north star names `board-model` |
| Free document names | No check | Any client can create any document name | Validation limits abuse |
| TypeScript 7 | Faster builds | Plugin and editor support still moving | Risk without benefit for a skeleton |

## Affected Components

| Component | Impact |
|-----------|--------|
| board-model | Defines the schema and its functions |
| sync-server | Owns each board document and checks its name |
| canvas-web | Writes through board-model only |

## Consequences

**Positive:**
- Each later feature adds its own Yjs root beside `notes` with a clear owner.

**Negative:**
- Three packages need build order in CI.

**Risks:**
- A client could write the Yjs map directly and skip validation. `listNotes` skips malformed notes.
