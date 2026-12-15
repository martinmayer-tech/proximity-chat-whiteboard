# Changelog (0000047-token-name-format-chars, 15 Dec 2026)

**Feature:** Token name format characters
**Version:** 0.42.0
**PR:** [#45](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/45). The north-star skill sets the link in its post-merge commit

## What changed

- Token names refuse control, format, surrogate, and line or paragraph separator characters (ADR-0052).

## Why

The bug hunt found that token names can hold bidi controls, zero-width characters, and lone surrogates (backlog 0000047).

## Deviations

None

## Validation results

- 342 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 92 `canvas-web` unit, 17 `agent-mcp`, 123 `sync-server`, 46 end-to-end.
- The existing token route tests still pass.
- The security review found no open critical or high issue.

## Skipped phases

None
