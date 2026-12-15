# Migration proposal: offline copy per account

**Component:** canvas-web
**Kind:** additive
**Decision:** ADR-0049, decided by the agent

## Change

A signed-in page opens its offline copy in a new IndexedDB database named `offline:{subject}:{board name}`. The stores inside stay as they are. With sign-in off, the name stays the board name.

## Why

Every account on one browser shared a board's offline copy, so the next account could read cached notes (backlog 0000037).

## Destructive operations

None to the schema. No store or field drops or renames. Sign-out deletes the account's copies and copies from earlier versions. Those copies are browser caches of boards that `sync-server` holds, so only edits that never reached the server go with them.

## Rollback

Ship the earlier `canvas-web`. It opens copies under the board name again and syncs them from the server.
