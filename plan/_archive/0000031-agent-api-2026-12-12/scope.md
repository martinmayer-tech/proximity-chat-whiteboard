---
title: "Scope - Agent API"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.17.0"
---
# Scope - Agent API

**Feature:** 0000031-agent-api
**Version:** 0.17.0

## In Scope

- The route rules, request rules, and rate cap in `board-api.ts`.
- The note routes under `/api/v1/boards/{id}/notes`.
- The event stream at `/api/v1/boards/{id}/events`.
- The size cap on REST edits, and revocation of streams.
- The OpenAPI spec for the new routes.

## Out of Scope

- Presence or a cursor for REST agents.
- Note resize and colour changes.
- Person tokens on the note routes.

## Deferred

- Nothing deferred.
