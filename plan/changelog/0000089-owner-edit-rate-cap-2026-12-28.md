# Changelog (0000089-owner-edit-rate-cap, 28 Dec 2026)

**Feature:** Owner edit rate cap
**Version:** 0.79.0
**PR:** [#104](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/104)

## What changed

- All agent tokens of one person share 60 calls a second. Each token keeps its own limit of 20.
- The note calls of one person handle at most about 8 MiB of board data a second. An edit counts the whole board. On a 3 MiB board, that allows 3 edits a second.
- A call past a limit gets the existing 429 `too-many-requests`, and the board stays as it was.
- With auth off, the limits per person don't apply.

## Why

One person may hold 50 tokens, and each edit copies the whole board. In a test, 20 tokens on a 3 MiB board made another person wait 829 ms for an edit. With the limits, the wait is 3 ms (ADR-0096).

## Deviations

- None.

## Validation results

- A server test covers both limits, parallel edits, reads, another owner, and auth off.

## Skipped phases

None
