# Changelog (0000053-presence-colour-check, 15 Dec 2026)

**Feature:** Presence colour check
**Version:** 0.41.0
**PR:** [#44](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/44). The north-star skill sets the link in its post-merge commit

## What changed

- `readPresence` drops a state whose colour is not in `USER_COLOURS` (ADR-0051).

## Why

The bug hunt found that presence accepts any colour string (backlog 0000053).

## Deviations

None

## Validation results

- 340 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 92 `canvas-web` unit, 17 `agent-mcp`, 121 `sync-server`, 46 end-to-end.
- The live cursor end-to-end tests pass.
- The security review found no open critical or high issue.

## Skipped phases

None
