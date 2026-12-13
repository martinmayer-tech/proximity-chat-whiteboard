# Changelog (0000064-voice-rebuild-gain, 13 Dec 2026)

**Feature:** Voice rebuild gain
**Version:** 0.37.0
**PR:** [#39](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/39). The north-star skill sets the link in its post-merge commit

## What changed

- `onSignal` runs `placeVoices` after it opens a link, so a rebuilt link plays at its range gain (ADR-0046).
- The signal pacer keys queued signals by peer, and `closeLink` drops them.

## Why

The pass 3 hunt found a silent link after a rebuild and stale queued signals (P3-VOICE-1, P3-VOICE-2).

## Deviations

None

## Validation results

- 330 tests pass in a clean clone with PostgreSQL: 62 `board-model`, 84 `canvas-web` unit, 17 `agent-mcp`, 121 `sync-server`, 46 end-to-end.
- The pass 3 browser probe hears the peer at gain 1 right after a rebuild.
- The security review found no open critical or high issue.

## Skipped phases

None
