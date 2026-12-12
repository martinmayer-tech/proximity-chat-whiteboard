---
title: "Scope - Agent tokens"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.16.0"
---
# Scope - Agent tokens

**Feature:** 0000030-agent-tokens
**Version:** 0.16.0

## In Scope

- The token rules in `agent-tokens.ts`.
- Migration `0002`, the PostgreSQL token store, and the memory token store.
- The issue, list, and revoke routes under `/api/v1/agent-tokens`, and their OpenAPI spec.
- Agent tokens on the WebSocket, with scope, read-only access, and revocation.

## Out of Scope

- Board routes for agents (row 17) and the MCP server (row 18).
- Closing a connection when its token expires.

## Deferred

- A token page in `canvas-web` (backlog 0000033).
