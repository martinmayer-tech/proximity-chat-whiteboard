---
title: "Domain Glossary - Agent MCP server"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.18.0"
---
# Domain Glossary - Agent MCP server

**Feature:** 0000032-agent-mcp
**Version:** 0.18.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| MCP client | A program that starts `agent-mcp` and calls its tools | agent client | REQ-002, REQ-003 |
| Tool | A named MCP operation with a zod input shape | MCP tool | REQ-002 |
| Tool error | A tool result with `isError` true and an error code | - | REQ-002, REQ-003 |
| Board client | The HTTP client for the four note routes | API client | REQ-001, REQ-002 |
| stdio transport | MCP messages over the process's stdin and stdout | stdio | REQ-003 |
