# Security Report - Agent API

**Feature:** 0000031-agent-api
**Version:** 0.17.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature adds note routes and an event stream for agent tokens to `sync-server`. `ws` 8.23.2 moves from a dev to a runtime dependency.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-3101 | medium | authorisation | sync-server | An agent could edit a board outside its scope, or edit with a read token | `authoriseAgent` checks the scope on each request (`src/sync-server/src/board-routes.ts:50`), and each write route calls `needsWrite` (`:89`, `:95`, `:106`). Tests cover both | mitigated |
| S-3102 | medium | integrity | sync-server | A REST edit could grow a board past the 4 MiB cap | The edit runs on a copy, and `allowsSize` checks the update first (`src/sync-server/src/server.ts:124`). A mutation run without it failed REQ-002 AC-3 | mitigated |
| S-3103 | medium | denial-of-service | sync-server | Many edits copy a large board each time | 20 requests per second per token, the 16 KiB body cap, and the board cap | accepted |
| S-3104 | low | denial-of-service | sync-server | A stream client sends large frames | The stream takes no messages, and `maxPayload` of 1 KiB closes it (`src/sync-server/src/board-events.ts:46`) | mitigated |
| S-3105 | low | request-forgery | sync-server | A web page calls the routes or opens a stream from a browser | A disallowed `Origin` gets 403 (`src/sync-server/src/board-routes.ts:43`). The routes need a bearer header, which a page can't set on a WebSocket | mitigated |
| S-3106 | low | data-exposure | sync-server | Note text reaches the logs | The `agent edit` line logs the token id, board, and action only. A 500 hides its cause (`src/sync-server/src/board-routes.ts:120`) | mitigated |
| S-3107 | low | session | sync-server | A revoked token keeps a stream open | A revoke closes the token's streams with code 4401. A test checks it | mitigated |

Every write goes through `board-model` functions, which check each value again. No SQL takes user text.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| `ws` (now runtime) | 8.23.2 | none | none | none |
