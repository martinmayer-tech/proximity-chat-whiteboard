---
title: "agent-mcp quirks"
summary: "Behaviours of agent-mcp that clients and tests depend on."
---
# Quirks

## update_note checks x and y itself

An MCP input shape can't say that `x` needs `y`. The tool handler refuses a lone `x` or `y` before any request.

## Tests need a person on the board

A `sync-server` without a database keeps a board only while someone holds it. The tool tests keep a person on the board, so a later `list_notes` sees earlier edits.

## The rate cap counts tool calls

`sync-server` allows 20 requests per second per token, and 60 for all tokens of one person. On a large board, it allows fewer (ADR-0096). Each tool call is one request, so a fast client gets `too-many-requests`.
