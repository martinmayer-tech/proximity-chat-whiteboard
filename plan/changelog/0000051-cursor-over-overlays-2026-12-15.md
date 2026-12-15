# Changelog (0000051-cursor-over-overlays, 15 Dec 2026)

**Feature:** Cursor over overlays
**Version:** 0.47.0
**PR:** [#50](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/50). The north-star skill sets the link in its post-merge commit

## What changed

- The board view reads cursor moves and leaves on the board host, so a cursor over an overlay stays visible (ADR-0057).

## Why

The bug hunt found that a cursor over the editor vanishes for others (backlog 0000051).

## Deviations

- The host listeners use an abort signal, since the host outlives the board view.
- Firefox and Safari did not run, since this container holds Chromium only.

## Validation results

- 358 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 95 `canvas-web` unit, 17 `agent-mcp`, 133 `sync-server`, 49 end-to-end.
- A peer sees the cursor over the open editor.
- The security review found no open critical or high issue.

## Skipped phases

None
