---
title: "agent-mcp risk"
summary: "The risk level of agent-mcp and the register rows that touch it."
---
# Risk

The component risk level is medium.

## Register rows

| ID | Description | Likelihood | Impact | Mitigation | Status |
|----|-------------|------------|--------|-----------|--------|
| P32-R-001 | The token leaks through an error or log line | low | high | Fixed error text, stderr logs without the token, and tests that scan output | open |
| P32-R-002 | The token travels in clear text to a remote host | low | high | The settings check refuses HTTP to a host that is not loopback | open |
| P32-R-003 | The SDK passes bad input to a handler | low | medium | zod shapes on every tool, and a test with a spy client | open |
| P32-R-004 | The SDK brings transitive packages with advisories | medium | low | `pnpm audit --prod` before each release | open |
| P32-R-005 | A stdout write breaks the MCP protocol | low | medium | Every log line goes to stderr, and a test runs a real client | open |
