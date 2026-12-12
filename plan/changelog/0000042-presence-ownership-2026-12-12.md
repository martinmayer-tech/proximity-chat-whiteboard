# Changelog (0000042-presence-ownership, 12 Dec 2026)

**Feature:** Presence ownership
**Version:** 0.23.0
**PR:** [#25](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/25). The north-star skill sets the link in its post-merge commit

## What changed

- An awareness client id belongs to the first connection on the board that holds it, until that connection leaves (ADR-0031). Another connection can no longer change, clear, or sign signals under it.
- Agents always show `voice` null, so the relay passes no signal between an agent and a person.
- `stampPresence` takes any value. A state that isn't a plain object drops as `malformed`, and the sender stays connected.

## Why

The second bug hunt pass took over a person's cursor and voice signals with a borrowed client id. It also joined voice with a read-only agent token, and closed a sender with a primitive state (ADR-0028).

## Deviations

None

## Validation results

- 254 tests pass in a clean clone with PostgreSQL: 46 `board-model`, 59 `canvas-web` unit, 12 `agent-mcp`, 96 `sync-server`, 41 end-to-end.
- The pass 2 hijack and primitive-state probes now get the expected answers.
- The security review found no open critical or high issue.

## Skipped phases

None
