---
title: "ADR 0044: HTTP body limits"
summary: "An oversized body gets 413 after a bounded drain, and note text counts UTF-16 code units in every spec."
status: "proposed"
component: "sync-server"
version: "0.35.0"
---
# ADR-0044 - HTTP body limits

**Feature:** 0000062-http-body-limits
**Decided by:** agent
**Date:** 2026-12-13T12:42:11Z

## Context

The pass 3 hunt found resets on oversized bodies and a unit gap in the text limit (P3-API-1, P3-API-3).

## Decision

- `readJson` reads past the cap without storing, then answers 413.
- Past 1 MiB, `readJson` destroys the request.
- `openapi.yaml` and `agent-mcp` describe note text as at most 2,000 UTF-16 code units.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Answer 413 at once with `Connection: close` | Reads nothing more | The client still sees a reset while it sends | Clients need the answer |
| Count code points on the server | Matches JSON Schema | `board-model` and every client count UTF-16 | One unit across the system |
| Refuse on `Content-Length` only | No read at all | Misses chunked bodies, and still resets | The drain covers both |

## Consequences

**Positive:**
- Clients always see 413 for a body up to 1 MiB, and the spec matches the server.

**Negative:**
- The server reads up to 1 MiB that it then drops.

**Risks:**
- A client that won't read until it has sent all of a body past 1 MiB still sees a reset.
