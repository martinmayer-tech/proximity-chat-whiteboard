# Changelog (0000063-zoomed-out-controls, 13 Dec 2026)

**Feature:** Zoomed-out controls
**Version:** 0.36.0
**PR:** [#38](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/38). The north-star skill sets the link in its post-merge commit

## What changed

- `deleteButtonOutside` in `board-input.ts` is true for a note box under 48 pixels on a side (ADR-0045).
- The selection outline takes the `compact` class from it.
- A compact outline puts the delete button outside the top-right corner.

## Why

At zoom 0.1 the delete button covered the whole note, so a press meant to drag deleted it (P3-CANVAS-1).

## Deviations

- REQ-002 RED ran against the code before the REQ-001 change, because the browser test needs the full page.

## Validation results

- 326 tests pass in a clean clone with PostgreSQL: 62 `board-model`, 80 `canvas-web` unit, 17 `agent-mcp`, 121 `sync-server`, 46 end-to-end.
- The zoomed-out drag test failed on the earlier code and passes on the change.
- The security review found no open critical or high issue.

## Skipped phases

None
