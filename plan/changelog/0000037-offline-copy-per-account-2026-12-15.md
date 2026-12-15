# Changelog (0000037-offline-copy-per-account, 15 Dec 2026)

**Feature:** Offline copy per account
**Version:** 0.39.0
**PR:** [#42](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/42). The north-star skill sets the link in its post-merge commit

## What changed

- A signed-in page opens its offline copy as `offline:{subject}:{board}` (ADR-0049).
- Sign-out deletes the account's copies and copies from earlier versions before the redirect.

## Why

The bug hunt found that every account on one browser shares a board's offline copy (backlog 0000037).

## Deviations

- The entry suggested a Playwright test with two accounts. The end-to-end suite runs with sign-in off, so unit tests with a fake IndexedDB factory cover the rules.
- The agent counts the new database name as additive, because no store or field drops or renames (`proposed-offline-copy-per-account.md`).

## Validation results

- 336 tests pass in a clean clone with PostgreSQL: 62 `board-model`, 90 `canvas-web` unit, 17 `agent-mcp`, 121 `sync-server`, 46 end-to-end.
- The offline copy end-to-end test passes with sign-in off.
- The security review found no open critical or high issue.

## Skipped phases

None
