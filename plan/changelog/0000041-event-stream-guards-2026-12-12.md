# Changelog (0000041-event-stream-guards, 12 Dec 2026)

**Feature:** Event stream guards
**Version:** 0.21.0
**PR:** [#23](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/23). The north-star skill sets the link in its post-merge commit

## What changed

- A frame over 1 KiB on the agent event stream closes only that stream. Before, it stopped the whole `sync-server` process.
- Any data frame closes the stream with 1008 `no-messages`, as the contract says.
- Each agent token holds at most 5 open streams. The sixth upgrade gets 429 `too-many-streams` (ADR-0029).
- Token issues count and create in one step, so parallel requests can't pass the cap of 50 live tokens.

## Why

The second bug hunt pass found each gap with probes against a real server and PostgreSQL (ADR-0028).

## Deviations

- The token store keeps `create` for its own tests and gains `createUnderCap`. The plan first named a rename.

## Validation results

- 241 tests pass in a clean clone with PostgreSQL: 45 `board-model`, 59 `canvas-web` unit, 12 `agent-mcp`, 84 `sync-server`, 41 end-to-end.
- The pass 2 probes now get the expected answer for each case they flagged.
- The security review found no open critical or high issue.

## Skipped phases

None
