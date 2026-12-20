# Changelog (0000077-board-history-compaction, 20 DEC 2026)

**Feature:** Board history compaction
**Version:** 0.62.0
**PR:** [#70](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/70). The north-star skill sets the link in its post-merge commit

## What changed

- `board-model` rebuilds a board without its overwrite history, measures the history ratio, refuses retired history, and reapplies notes.
- `sync-server` resets a board's history past the ratio. It archives the old state in the new `board_history_archive` table, closes the board with reason `board-reset`, and refuses old history.
- `canvas-web` reloads a reset board, reapplies unsent note changes, and shows a count.
- The soak checks that heap stays flat and that a reset ran.

## Why

Each Yjs overwrite keeps a tombstone. Heap grew 14 MiB per 30,000 edits on a busy board. The human approved a guarded reset (ADR-0077).

## Deviations

- Board connections close with code 1000 and reason `board-reset`. Only event streams use 4409.
- A board stays refused at sign-in until its old history unloads.
- The short soak uses lower reset thresholds (ADR-0078).
- `BoardStore.reset` is optional.

## Validation results

- 384 unit tests and 53 e2e tests pass. Lint and typecheck pass.
- Soak: 5,397 edits, 1 reset, 60 recoveries, heap 21.9 to 24.0 MiB.
- Security: no critical or high finding. Archive retention goes to backlog 0000081.

## Skipped phases

None
