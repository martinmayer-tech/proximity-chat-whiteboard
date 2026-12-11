---
title: "ADR 0007: OIDC sign-in with Keycloak and token checks in sync-server"
summary: "canvas-web signs in with the code flow and PKCE. sync-server checks each access token with jose and fails closed."
status: "accepted"
component: "sync-server"
version: "0.3.0"
---
# ADR-0007 - OIDC sign-in with Keycloak and token checks in sync-server

**Feature:** 0000003-oidc-sign-in
**Decided by:** agent
**Date:** 2026-12-11T01:41:08Z

## Context

Any client that reaches `sync-server` can read and write any board. The north star fixes oidc-client-ts in the browser, Keycloak 26.4 for tests, and jose on the server.

## Decision

- Keycloak realm `whiteboard` owns user accounts. People register there.
- `canvas-web` is a public client with the authorisation code flow and PKCE S256. It holds no secret.
- An audience mapper adds `sync-server` to each access token. `sync-server` checks signature, issuer, audience, and expiry with jose against the realm JWKS. It accepts RS256 only.
- `sync-server` keeps the connection user in memory. It logs the user id only.
- `sync-server` fails closed. It needs `OIDC_ISSUER`, or an explicit `AUTH_DISABLED=true` that logs a warning.
- The realm file `deploy/keycloak/whiteboard-realm.json` holds no users and no secrets. Compose takes the admin password from the environment.
- `KC_HOSTNAME` fixes the issuer. `OIDC_JWKS_URL` lets a container fetch keys from the internal host.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Check tokens through Keycloak introspection | Revocation shows at once | A network call per connection, and a client secret | Local JWKS checks meet the latency target with no secret |
| A confidential client with a backend for the frontend | Tokens stay off the browser | A new server component | The stack has no web backend |
| Admit anonymous clients when no issuer is set | Fewer settings for dev | An unset variable opens every board | Fail closed is safer |
| Seed test users in the realm file | Fast tests | Passwords in the repo | Breaks the credential rule |

## Affected Components

| Component | Impact |
|-----------|--------|
| sync-server | Checks each token and keeps the connection user |
| canvas-web | Signs people in and sends the access token |

## Consequences

**Positive:**
- Only signed-in people reach boards.
- Later features can name each cursor and voice.

**Negative:**
- A token stays valid on an open socket until the socket closes.
- The access token lives in browser session storage.

**Risks:**
- An issuer mismatch between browser and container URLs refuses every client. `KC_HOSTNAME` and `OIDC_JWKS_URL` mitigate it.
