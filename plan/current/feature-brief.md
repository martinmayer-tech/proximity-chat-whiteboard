---
title: "Feature Brief - 0000032-agent-mcp"
summary: "A new agent-mcp component exposes the agent note routes as MCP tools over stdio, so an MCP client works on boards with an agent token."
---
# Feature Brief - Agent MCP server

## Business Goal

The north star asks for `agent-mcp`, so agent clients work on boards through the access layer. Many agent clients speak MCP and not plain HTTP. An MCP server turns the note routes into tools that such a client can call.

## Features

- US-001: As an agent client, I want board tools over MCP, so that I can list and edit notes without HTTP code.
- US-002: As a person, I want the MCP server to act only within my agent token, so that its scope and revocation still hold.
- US-003: As an operator, I want the server to start from two settings and never reveal the token.

## Target Architecture

### Components

A new `agent-mcp` component. It runs as a stdio MCP server that an agent client starts. It calls the `sync-server` note routes with an agent token.

### Data Ownership

`agent-mcp` owns no data. It changes notes only through the `sync-server` routes.

### Integration Points

- An MCP client starts `agent-mcp` over stdio.
- `agent-mcp` calls `listNotes`, `createNote`, `updateNote`, and `deleteNote` in `openapi.yaml`.

## Stack

Node 22 with TypeScript, `@modelcontextprotocol/sdk` 1.32.2, and zod 4.6.7.

## Scope Boundaries

### In Scope

- Four tools: list, add, change, and delete notes.
- Settings from `BOARD_API_URL` and `AGENT_TOKEN`.
- API refusals as tool errors with the server's error code.

### Out of Scope

- The event stream over MCP.
- A remote MCP transport over HTTP.
- Token issue or revoke from `agent-mcp`.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A tool call adds at most 100 ms over the route it calls.
- The token never appears in tool output or logs.

## Scenario Paths

- Happy path: a client calls `add_note`. A person on the board sees the note, and the tool returns it.
- Failure path: a read token calls `add_note`. The tool returns an error with `read-only`.
- Failure path: `AGENT_TOKEN` is missing. The server exits with a message that names the setting.

## Acceptance Criteria

1. An MCP client lists, adds, changes, and deletes notes through four tools, and people see each change.
2. API refusals reach the client as tool errors with the server's code, and bad input never reaches the API.
3. The stdio server starts from its two settings, refuses bad settings, and never prints the token.
