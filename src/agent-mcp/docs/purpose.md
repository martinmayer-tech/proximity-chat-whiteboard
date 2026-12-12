---
title: "agent-mcp purpose"
summary: "What agent-mcp does, and what it does not own."
---
# Purpose

`agent-mcp` is an MCP server that an agent client starts over stdio. It offers four tools that list, add, change, and delete notes (ADR-0024). Each tool calls one note route of `sync-server` with an agent token.

It reads two settings from its environment: `BOARD_API_URL` and `AGENT_TOKEN`. The URL must use HTTPS unless its host is loopback.

It owns no data. `sync-server` checks the token's scope and access on each call. This component has no `data-contract.md`.

## Not responsible for

- Storing boards or notes. `sync-server` owns each board document.
- Issuing or revoking agent tokens. People do that through `sync-server`.
- Following live changes. A client calls `list_notes` again.
