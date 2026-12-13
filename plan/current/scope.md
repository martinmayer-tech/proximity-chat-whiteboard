---
title: "Scope - Token checks"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.33.0"
---
# Scope - Token checks

**Feature:** 0000060-token-checks
**Version:** 0.33.0

## In Scope

- A second agent check after the request body arrives.
- A required `exp` claim on person and agent tokens.
- Close code 4401 `token-revoked` on the revoked agent's WebSocket.
- Uppercase ids and 405 on the token id path.

## Out of Scope

- Token refresh.
- A revoke list for person tokens.

## Deferred

- Nothing deferred.
