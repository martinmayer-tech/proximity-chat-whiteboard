---
title: "ADR 0098: Idle board unload"
summary: "Hocuspocus already unloads idle boards. The server fixes the setting and tests each path, with no unload timer of its own."
status: "accepted"
component: "sync-server"
version: "0.81.0"
---
# ADR-0098 - Idle board unload

**Feature:** 0000079-idle-board-unload
**Decided by:** agent
**Date:** 2026-12-28T02:59:44Z

## Context

Backlog entry 0000079 asked `sync-server` to unload a board once it has no connection and its last store succeeded. Hocuspocus 4.10 already does this. A probe of 10,387 random visits, 406 failed stores, and 71 resets left no board loaded.

## Decision

- The server sets `unloadImmediately: true` itself.
- `SyncServer.openBoards()` returns the number of loaded boards, for the tests and the soak.
- Tests cover each way to leave a board, a failed store, and a reset.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Add a timer that unloads idle boards | Also covers a fault in Hocuspocus | A second path can race with a store or a reset | The probe found nothing for it to do |
| Close the entry without code | No change | An upgrade could break it unseen | The tests keep it true |
| Keep idle boards for a while | Faster return to a board | More heap | The entry asks for less heap |

## Consequences

**Positive:** the heap follows the boards in use, and a change in Hocuspocus fails a test.

**Negative:** a board loads from PostgreSQL each time that its first person returns.

**Risks:** none known.
