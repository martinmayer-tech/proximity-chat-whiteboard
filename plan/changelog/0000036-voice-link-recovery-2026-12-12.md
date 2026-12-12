# Changelog (0000036-voice-link-recovery, 12 Dec 2026)

**Feature:** Voice link recovery
**Version:** 0.24.0
**PR:** [#26](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/26). The north-star skill sets the link in its post-merge commit

## What changed

- A leave during the microphone wait now stops the microphone when it arrives.
- A failed voice link closes, and the pair builds a fresh one (ADR-0032). A fresh offer replaces an answered link.
- Every offer step catches its errors, so no voice step leaves an unhandled rejection.
- Outbound signals pass a token bucket of 10 at once and 40 a second. A mesh of 8 new links no longer loses candidates at the relay cap.
- A page back from the back-forward cache restores its presence, and voice rebuilds its links.

## Why

Pass 1 found the cancelled join, the dead link, and the unhandled offer rejection (ADR-0025). Pass 2 found the lost candidates and the dark page after a cache return (ADR-0028).

## Deviations

- The REQ-004 AC-2 test first expected the voice state `{ muted: false }`. With a null cursor, the state also carries a position, as ADR-0011 requires. The test now checks the `muted` field only.

## Validation results

- 265 tests pass in a clean clone with PostgreSQL: 46 `board-model`, 70 `canvas-web` unit, 12 `agent-mcp`, 96 `sync-server`, 41 end-to-end.
- A paced burst of 96 signals passes the real relay cap with no drops.
- The security review found no open critical or high issue.

## Skipped phases

None
