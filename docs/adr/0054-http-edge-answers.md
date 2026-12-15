---
title: "ADR 0054: HTTP edge answers"
summary: "Edge requests under `/api/` get the documented JSON answers, and health and refusal answers aren't cached."
status: "proposed"
component: "sync-server"
version: "0.44.0"
---
# ADR-0054 - HTTP edge answers

**Feature:** 0000048-http-edge-answers
**Decided by:** agent
**Date:** 2026-12-15T04:14:13Z

## Context

The bug hunt found four edge answers that miss the spec (backlog 0000048).

## Decision

- `onUpgrade` refuses any `/api/` path that the event stream doesn't take with 404 JSON.
- `pathOf` reads the path of an absolute-form request line.
- `/healthz` and upgrade refusals send `Cache-Control: no-store`.
- The note writes list 415 in the spec.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Refuse absolute-form requests | No parsing | Proxies send them | HTTP/1.1 servers must accept them |
| Leave upgrades under `/api/` to Hocuspocus | No code | Opens board sync on a documented REST path | The API prefix belongs to the agent routes |

## Consequences

**Positive:**
- Every edge answer matches the spec.

**Negative:**
- An upgrade under `/api/` can't sync a board.

**Risks:**
- None beyond the upgrade rule.
