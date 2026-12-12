---
title: "Scope - MCP client hardening"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.26.0"
---
# Scope - MCP client hardening

**Feature:** 0000044-mcp-client-hardening
**Version:** 0.26.0

## In Scope

- No redirect following.
- Error mapping for the body read, and a shape check on each success body.
- A stdin close that waits for running calls.

## Out of Scope

- Retries.
- Changes to the note routes.

## Deferred

- Nothing deferred.
