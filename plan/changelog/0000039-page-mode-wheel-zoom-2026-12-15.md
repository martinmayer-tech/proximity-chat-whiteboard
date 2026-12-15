# Changelog (0000039-page-mode-wheel-zoom, 15 Dec 2026)

**Feature:** Page-mode wheel zoom
**Version:** 0.48.0
**PR:** [#51](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/51). The north-star skill sets the link in its post-merge commit

## What changed

- `wheelSteps` scales page-mode deltas by the view height, so page-mode wheels zoom the board (ADR-0058).

## Why

The bug hunt found that a page-mode wheel barely zooms (backlog 0000039).

## Deviations

- The view height defaults to 800 pixels, so the old step tests run unchanged.
- No end-to-end test runs, since Chromium sends pixel-mode wheels.

## Validation results

- 360 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 97 `canvas-web` unit, 17 `agent-mcp`, 133 `sync-server`, 49 end-to-end.
- A page-mode wheel zooms the board.
- The security review found no open critical or high issue.

## Skipped phases

None
