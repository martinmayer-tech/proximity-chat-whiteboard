# Security Report - Agent MCP server

**Feature:** 0000032-agent-mcp
**Version:** 0.18.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** agent-mcp
**Review Scope:** the diff against `origin/main`

The feature adds the `agent-mcp` component. It runs over stdio, holds an agent token from its environment, and calls the four note routes. `@modelcontextprotocol/sdk` 1.32.2 and `zod` 4.6.7 are new runtime dependencies.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-3201 | medium | data-exposure | agent-mcp | The token could leak through an error message or a log line | Errors carry fixed codes only (`src/agent-mcp/src/board-client.ts:85`, `src/agent-mcp/src/tools.ts:36`). Logs name the origin only (`src/agent-mcp/src/main.ts:8`). REQ-003 AC-3 scans every output byte, and a mutation run that logged the token failed it | mitigated |
| S-3202 | medium | transport | agent-mcp | The token could travel in clear text to a remote host | `readConfig` refuses HTTP unless the host is loopback (`src/agent-mcp/src/config.ts:21`). REQ-001 AC-1 tests it | mitigated |
| S-3203 | low | input-validation | agent-mcp | Bad tool input could reach the API | zod shapes follow the spec limits, and `update_note` checks `x` with `y` (`src/agent-mcp/src/tools.ts:71`). REQ-002 AC-3 uses a spy client. `sync-server` checks every value again | mitigated |
| S-3204 | low | denial-of-service | agent-mcp | A stalled API holds a tool call open | Each request stops after 10 seconds (`src/agent-mcp/src/board-client.ts:80`) | mitigated |
| S-3205 | low | authorisation | agent-mcp | The tools could act beyond the token | `agent-mcp` holds no rights of its own. `sync-server` checks scope and access on each call, and REQ-002 AC-2 tests both | mitigated |

Path segments go through `encodeURIComponent`, and the input shapes allow no `/` or `.` in ids. No SQL or shell takes user text.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| `@modelcontextprotocol/sdk` | 1.32.2 | none | none | none |
| `zod` (in `agent-mcp`) | 4.6.7 | none | none | none |

`pnpm audit --prod` found no known vulnerabilities across the workspace.
