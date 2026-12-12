---
title: "Risk Register - Agent MCP server"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.18.0"
---
# Risk Register - Agent MCP server

**Feature:** 0000032-agent-mcp
**Version:** 0.18.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | The token leaks through an error or log line | low | high | Fixed error text, stderr logs without the token, and tests that scan output | open |
| R-002 | security | The token travels in clear text to a remote host | low | high | The settings check refuses `http` for a host that is not loopback | open |
| R-003 | technical | The SDK passes bad input to a handler | low | medium | zod shapes on every tool, and a test with a spy client | open |
| R-004 | operational | The SDK brings many transitive packages with advisories | medium | low | `pnpm audit --prod` in P3 | open |
| R-005 | technical | A stdout write breaks the MCP protocol | low | medium | All logs go to stderr, and the stdio test runs a real client | open |
