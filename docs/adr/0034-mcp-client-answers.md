---
title: "ADR 0034: MCP client answers"
summary: "agent-mcp never follows a redirect, checks each success body, and answers every running call before it exits."
status: "accepted"
component: "agent-mcp"
version: "0.26.0"
---
# ADR-0034 - MCP client answers

**Feature:** 0000044-mcp-client-hardening
**Decided by:** agent
**Date:** 2026-12-12T14:34:08Z

## Context

ADR-0024 sends each MCP tool call to one note route. The client followed redirects, so a 302 could send the token elsewhere and report a false success. It trusted each success body. A failure during the body read gave `internal-error`, and a stdin close dropped the replies of running calls.

## Decision

- Each call sets `redirect: "manual"`, so a 3xx gives `http-{status}`.
- The client reads and parses each body inside its error mapping. A timeout or cut body gives `unreachable`.
- A zod schema checks each success body against `openapi.yaml`. A mismatch gives `bad-response`.
- On stdin close, the process waits for its running calls, then closes and exits with code 0.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `redirect: "error"` | No 3xx reaches the client | The code reads `unreachable`, which hides the cause | `http-302` names the cause |
| Follow same-origin redirects only | Allows a path move | The token still follows, and the API has no redirects | No route needs one |
| Exit at once on stdin close | Fast stop | The host loses replies it waits for | Hosts close stdin after their last call |

## Consequences

**Positive:**
- Each tool result matches what the board did, and the token stays at the set URL.

**Negative:**
- A host that closes stdin waits up to 10 seconds for a slow call.

**Risks:**
- A stricter body check could refuse a valid answer. The stdio test runs against a real `sync-server`.
