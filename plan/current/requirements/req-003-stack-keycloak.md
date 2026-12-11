---
title: "Requirement: REQ-003 - Stack with Keycloak"
summary: "Compose and CI run Keycloak 26.4 with the whiteboard realm."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-003 - Stack with Keycloak

**Feature:** 0000003-oidc-sign-in
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I start Keycloak with the stack and CI tests sign-in against it, so that sign-in stays tested.

## Functional Requirements
- `deploy/keycloak/whiteboard-realm.json` defines realm `whiteboard` with self-registration, public client `canvas-web` with PKCE S256, and an audience mapper for `sync-server`. It holds no users and no secrets.
- Compose adds service `keycloak` from `quay.io/keycloak/keycloak:26.4` in `start-dev` mode with the realm import, on 127.0.0.1:8080.
- Compose reads the admin password from `KEYCLOAK_ADMIN_PASSWORD` and refuses to start without it.
- `sync-server` in Compose gets `OIDC_ISSUER` and `OIDC_JWKS_URL`. `canvas-web` gets the authority at build time.
- The CI e2e job starts Keycloak and runs the sign-in test with a random admin password.

## Acceptance Criteria
- [ ] AC-1: Compose runs Keycloak
  - Given the Compose file and `KEYCLOAK_ADMIN_PASSWORD` set
  - When `docker compose config` runs
  - Then it lists `keycloak` on 127.0.0.1:8080 with the realm import, and `sync-server` has `OIDC_ISSUER`
- [ ] AC-2: Realm holds no secrets
  - Given the realm file
  - When a test reads it
  - Then it holds client `canvas-web` as public with PKCE S256, the audience mapper, and no users or secrets
- [ ] AC-3: CI runs sign-in
  - Given a pull request
  - When the app workflow runs
  - Then the sign-in end-to-end test passes against Keycloak

## Dependencies
- REQ-001 and REQ-002.

## Input Validation

- [ ] Input source: `KEYCLOAK_ADMIN_PASSWORD` from the environment
- [ ] Allowed character pattern: any non-empty value
- [ ] maximum length: not applicable
- [ ] Failure behaviour: Compose refuses to start
- [ ] Logging policy: never log the value
