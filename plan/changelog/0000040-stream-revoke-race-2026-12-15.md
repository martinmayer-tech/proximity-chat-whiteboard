# Changelog (0000040-stream-revoke-race, 15 Dec 2026)

**Feature:** Stream revoke race
**Version:** 0.43.0
**PR:** [#46](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/46). The north-star skill sets the link in its post-merge commit

## What changed

- The event stream checks its token again once it registers, and closes with 4401 if a revoke landed meanwhile (ADR-0053).

## Why

The bug hunt found that a revoke during a stream upgrade closes nothing (backlog 0000040).

## Deviations

- The requirement first named a snapshot message. The stream sends `notes`, so the agent fixed the requirement before RED.

## Validation results

- 344 tests pass in a clean clone with PostgreSQL: 64 `board-model`, 92 `canvas-web` unit, 17 `agent-mcp`, 125 `sync-server`, 46 end-to-end.
- The race test fails on the old code and passes on the fix.
- The security review found no open critical or high issue.

## Skipped phases

None
