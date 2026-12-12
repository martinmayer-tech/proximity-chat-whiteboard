---
title: "ADR 0024: agent-mcp stdio server"
summary: "A new agent-mcp component serves four note tools over MCP stdio with the MCP SDK and zod, and calls only the sync-server note routes with an agent token."
status: "proposed"
component: "agent-mcp"
version: "0.18.0"
---
# ADR-0024 - agent-mcp stdio server

**Feature:** 0000032-agent-mcp
**Decided by:** agent
**Date:** 2026-12-12T03:27:38Z

## Context

The north star asks for `agent-mcp`, built with the MCP SDK and zod. ADR-0023 gave agents JSON note routes under `/api/v1`. MCP clients call tools, not routes.

## Decision

- A new `agent-mcp` component runs an MCP server over stdio with `@modelcontextprotocol/sdk` 1.32.2 and zod 4.
- It offers `list_notes`, `add_note`, `update_note`, and `delete_note`. Each calls one note route in the `sync-server` spec.
- It reads `BOARD_API_URL` and `AGENT_TOKEN` from the environment. The URL must use HTTPS unless its host is loopback.
- Tool input shapes match the spec limits. An API refusal returns a tool error with the server's code.
- It logs to stderr only and never writes the token.
- Its tests run against the real `sync-server` through that component's agent harness.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Streamable HTTP transport inside `sync-server` | No extra process | Mixes MCP sessions into the sync server, and needs a new auth path | stdio keeps the token on the agent's machine |
| Tools that edit Yjs documents directly | No HTTP hop | Breaks the data ownership of `sync-server` | Hard limit 5 |
| A tool for the event stream | Live changes | MCP tools return once, so a stream needs notifications | Clients can call `list_notes` again |
| A tool that lists boards | Easier start | No route lists them, so it would decode the token | Do not invent APIs |

## Consequences

**Positive:**
- Any MCP client works on boards with an agent token. Scope, access, and revoke still apply on the server.

**Negative:**
- Each agent machine runs a Node process. The SDK brings many transitive packages.

**Risks:**
- A token in an error message would leak. Fixed error text and a test guard against it.
