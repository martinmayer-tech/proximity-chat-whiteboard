# Changelog (0000044-mcp-client-hardening, 12 Dec 2026)

**Feature:** MCP client hardening
**Version:** 0.26.0
**PR:** [#28](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/28). The north-star skill sets the link in its post-merge commit

## What changed

- `agent-mcp` no longer follows redirects (ADR-0034). A 3xx gives `http-{status}`, and the token stays at the set board URL.
- A body that stalls or breaks off gives `unreachable` instead of `internal-error`.
- A success body that doesn't match its schema gives the new code `bad-response`.
- When stdin closes, the process answers each running call before it exits.

## Why

The second bug hunt pass found a false success through a redirect, lost replies at stdin close, and unchecked bodies (ADR-0028).

## Deviations

None

## Validation results

- 278 tests pass in a clean clone with PostgreSQL: 54 `board-model`, 70 `canvas-web` unit, 17 `agent-mcp`, 96 `sync-server`, 41 end-to-end.
- The pass 2 stdio probe now gets its reply before exit.
- The security review found no open critical or high issue.

## Skipped phases

None
