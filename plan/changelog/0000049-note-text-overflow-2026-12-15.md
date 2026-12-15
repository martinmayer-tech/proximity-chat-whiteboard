# Changelog (0000049-note-text-overflow, 15 Dec 2026)

**Feature:** Note text overflow
**Version:** 0.49.0
**PR:** [#52](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/52). The north-star skill sets the link in its post-merge commit

## What changed

- The board view masks each note's text with the note shape, so long text stays inside (ADR-0059).

## Why

The bug hunt found that long note text spills over other content (backlog 0000049).

## Deviations

- The test counts dark pixels in a screenshot, since the WebGL canvas keeps no readable buffer.
- Firefox and Safari did not run, since this container holds Chromium only.

## Validation results

- 362 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 97 `canvas-web` unit, 17 `agent-mcp`, 133 `sync-server`, 51 end-to-end.
- Long note text stops at the note edge.
- The security review found no open critical or high issue.

## Skipped phases

None
