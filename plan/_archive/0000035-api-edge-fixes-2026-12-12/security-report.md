# Security Report - API edge fixes

**Feature:** 0000035-api-edge-fixes
**Version:** 0.20.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server, agent-mcp
**Review Scope:** the diff against `origin/main`

The feature tightens HTTP answers in `sync-server` and the base URL rules in `agent-mcp`. No token, store schema, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-3501 | low | information disclosure | sync-server | Unknown `/api` paths answered with the Hocuspocus welcome text and status 200 | A JSON 404 answers them (`src/sync-server/src/server.ts:222`) | mitigated |
| S-3502 | low | integrity | sync-server | In memory mode, agent edits to an unloaded board vanished | A map holds board states until restart (`src/sync-server/src/server.ts:60`) | mitigated |
| S-3503 | low | denial-of-service | sync-server | The memory map never shrinks | Memory mode suits development and tests only. `quirks.md` says so, and the startup warning stays | accepted |
| S-3504 | medium | credential handling | agent-mcp | A base URL with credentials or a query passed, and every request would carry them | `readConfig` refuses them, and the message holds no URL part (`src/agent-mcp/src/config.ts:24`) | mitigated |

Header case matching widens no check. `text/json` still gets 415, and other schemes still get 401.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
