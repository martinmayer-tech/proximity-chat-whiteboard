# Security Report - MCP client hardening

**Feature:** 0000044-mcp-client-hardening
**Version:** 0.26.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** agent-mcp
**Review Scope:** the diff against `origin/main`

The feature keeps the agent token at the set board URL and makes each tool result match what the board did. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4401 | medium | credential exposure | agent-mcp | A 302 led the client to send the token to another server and report a false success | Each call sets `redirect: "manual"` (`src/agent-mcp/src/board-client.ts:116`) | mitigated |
| S-4402 | low | integrity | agent-mcp | A success body of any shape became a tool result | A zod schema checks each body (`src/agent-mcp/src/board-client.ts:72`) | mitigated |
| S-4403 | low | availability | agent-mcp | A stdin close dropped the replies of running calls | The process waits for running calls (`src/agent-mcp/src/tools.ts:37`) | mitigated |
| S-4404 | low | availability | agent-mcp | A hung call holds the process open after stdin closes | Each call times out after 10 seconds | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
