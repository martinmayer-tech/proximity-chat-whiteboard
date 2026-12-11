---
title: "Scope - Sign-in"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.3.0"
---
# Scope - Sign-in

**Feature:** 0000003-oidc-sign-in
**Version:** 0.3.0

## In Scope

- Access token checks in `sync-server` with jose, before a document loads.
- An explicit `AUTH_DISABLED` mode with a warning line, and a refusal to start with neither setting.
- Sign-in, registration through Keycloak, sign-out, and the user's name in `canvas-web`.
- The realm file `deploy/keycloak/whiteboard-realm.json`, with no users and no secrets.
- Keycloak 26.4 in Docker Compose and in CI.

## Out of Scope

- Password reset. The story map found it as a gap, and it needs a mail server.
- Agent tokens and the `/api/v1` API.
- Roles and per-board permissions.
- Token refresh on a live socket. Hocuspocus checks the token once per connection.

## Deferred

- Availability target. The local stack has no SLO until a deployed target exists.
