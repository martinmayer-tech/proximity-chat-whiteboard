---
title: "Scope - Outage answers"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.32.0"
---
# Scope - Outage answers

**Feature:** 0000059-outage-answers
**Version:** 0.32.0

## In Scope

- A token check that tells a failed token from a check that couldn't run.
- The refusal reason `auth-unavailable` on the WebSocket, and 503 `auth-unavailable` on the routes.
- A page sentence for `auth-unavailable` that keeps the sign-in.
- 503 on the note routes in `openapi.yaml`.

## Out of Scope

- Retries inside the token check.
- The token expiry claim (row 0000060).

## Deferred

- Nothing deferred.
