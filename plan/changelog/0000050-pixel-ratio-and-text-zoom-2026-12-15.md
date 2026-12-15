# Changelog (0000050-pixel-ratio-and-text-zoom, 15 Dec 2026)

**Feature:** Pixel ratio and text zoom
**Version:** 0.50.0
**PR:** [#53](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/53). The north-star skill sets the link in its post-merge commit

## What changed

- A pixel ratio watcher resizes the renderer on each change (ADR-0060).
- Note text resolution follows the zoom in powers of two, capped at 8.

## Why

The bug hunt found that the board blurs after a browser zoom and at high zoom (backlog 0000050).

## Deviations

- No end-to-end test checks sharpness, since Playwright can't change the ratio of an open page.
- Firefox and Safari did not run, since this container holds Chromium only.

## Validation results

- 366 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 101 `canvas-web` unit, 17 `agent-mcp`, 133 `sync-server`, 51 end-to-end.
- The board redraws at a new pixel ratio.
- The security review found no open critical or high issue.

## Skipped phases

None
