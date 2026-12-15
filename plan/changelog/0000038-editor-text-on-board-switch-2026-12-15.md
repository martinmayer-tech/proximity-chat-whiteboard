# Changelog (0000038-editor-text-on-board-switch, 15 Dec 2026)

**Feature:** Editor text on board switch
**Version:** 0.45.0
**PR:** [#48](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/48). The north-star skill sets the link in its post-merge commit

## What changed

- `Sync.beforeDestroy` runs each flush before the document closes, and the board view commits the open editor in one (ADR-0055).

## Why

The bug hunt found that a board switch can throw the open editor's text away (backlog 0000038).

## Deviations

- The end-to-end test passed on the old code in Chromium, which fires blur when it removes a focused element. A unit test of the flush order gave the failing test instead.
- Firefox and Safari did not run, since this container holds Chromium only.

## Validation results

- 354 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 93 `canvas-web` unit, 17 `agent-mcp`, 133 `sync-server`, 47 end-to-end.
- Typed text reaches the second page after a board switch.
- The security review found no open critical or high issue.

## Skipped phases

None
