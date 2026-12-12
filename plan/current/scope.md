---
title: "Scope - Agent MCP server"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.18.0"
---
# Scope - Agent MCP server

**Feature:** 0000032-agent-mcp
**Version:** 0.18.0

## In Scope

- The settings check and the board client in `agent-mcp`.
- Four MCP tools for notes, with zod input shapes.
- The stdio entry point.
- The component manifest and docs for `agent-mcp`.

## Out of Scope

- The event stream over MCP.
- A remote MCP transport over HTTP.
- Token issue or revoke from `agent-mcp`.
- A tool that lists boards.

## Deferred

- Nothing deferred.
