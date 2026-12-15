# Changelog (0000066-keycloak-feature-tests, 15 Dec 2026)

**Feature:** Keycloak feature tests
**Version:** 0.52.0
**PR:** [#56](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/56). The north-star skill sets the link in its post-merge commit

## What changed

- The sign-in suite tests the token panel, offline copy, and signed-in voice against Keycloak (ADR-0063).
- The token panel pre-fills the board id, not the document name.

## Why

The human asked for real Keycloak tests (ADR-0062).

## Deviations

- The token test found a panel fault, so the row fixed production code.
- The offline copy test first expected the wrong name, and the agent corrected it.
- Keycloak ran from its release archive, since this container has no Docker daemon.
- The first clean clone failed because PostgreSQL had stopped. A second failed because Vite refused a second dev server. A third, with a pause, passed.

## Validation results

- 377 tests pass in a clean clone with PostgreSQL and Keycloak: 64 `board-model`, 103 `canvas-web` unit, 17 `agent-mcp`, 136 `sync-server`, 51 end-to-end, 6 sign-in.
- Six sign-in tests pass against a real Keycloak.
- The security review found no open critical or high issue.

## Skipped phases

None
