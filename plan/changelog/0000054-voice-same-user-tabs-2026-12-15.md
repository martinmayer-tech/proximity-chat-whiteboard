# Changelog (0000054-voice-same-user-tabs, 15 Dec 2026)

**Feature:** Voice same user tabs
**Version:** 0.46.0
**PR:** [#49](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/49). The north-star skill sets the link in its post-merge commit

## What changed

- `voicePeers` skips peers that share the own user id, and the page sets it from the sign-in subject (ADR-0056).

## Why

The bug hunt found that two tabs of one person call each other (backlog 0000054).

## Deviations

- The page sets the user id on the mesh as a field, not a constructor argument, to keep the test call sites.
- Firefox and Safari did not run, since this container holds Chromium only.

## Validation results

- 356 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 95 `canvas-web` unit, 17 `agent-mcp`, 133 `sync-server`, 47 end-to-end.
- A person's second tab gets no call from the first.
- The security review found no open critical or high issue.

## Skipped phases

None
