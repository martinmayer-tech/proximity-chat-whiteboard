---
title: "Feature Brief - Sign-in"
summary: "People sign in through OpenID Connect, and sync-server knows the user of each connection."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Sign-in

**Feature ID:** 0000003-oidc-sign-in

## Business Goal

Any client that reaches `sync-server` can read and write any board. Later features need a name for each cursor and voice. This feature signs people in through OpenID Connect. `sync-server` then refuses anonymous clients and knows the user of each connection.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Checked connections | As a board owner, I want sync-server to refuse clients without a valid token, so that only signed-in people reach boards | must-have | 1 |
| Browser sign-in | As a person, I sign in through Keycloak and see my name on the board, so that others can tell who I am later | must-have | 1 |
| Stack with Keycloak | As a developer, I start Keycloak with the stack and CI tests sign-in against it, so that sign-in stays tested | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| `sync-server` | microservice | existing | Checks the access token of each connection with jose |
| `canvas-web` | microfrontend | existing | Signs people in with oidc-client-ts and sends the token |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| User accounts in the Keycloak realm `whiteboard` | Keycloak, external | none |
| User of each connection, in memory | `sync-server` | none |
| OIDC session in browser session storage | `canvas-web` | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| `canvas-web` | Keycloak | OIDC code flow with PKCE | Realm `whiteboard`, client `canvas-web` |
| `sync-server` | Keycloak | HTTPS JWKS fetch | `OIDC_ISSUER`, `OIDC_JWKS_URL` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | Node.js 22 |
| Framework | Hocuspocus 4.10 |
| Frontend | React 19, oidc-client-ts |
| Database | PostgreSQL 16, unchanged |
| ORM | none |
| Testing | Vitest, Playwright |
| IaC | none |
| Cloud | none |
| Compute | Docker Compose with Keycloak 26.4 |
| CI | GitHub Actions |
| Build target | docker |

## Scope Boundaries

### In Scope
- Token checks in `sync-server` with jose, and an explicit `AUTH_DISABLED` dev mode.
- Sign-in, sign-out, and the user's name in `canvas-web`.
- A Keycloak realm file with no users or secrets, run in Compose and CI.

### Out of Scope
- Agent tokens and the `/api/v1` API. Roadmap rows later cover them.
- Roles and per-board permissions.
- Token refresh on a live socket.

### Deferred
- Nothing deferred.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | With cached keys, a token check adds under 50 ms at connect | Integration test timing |
| Security | A refused token never reaches the document | Integration test |
| Security | No password or client secret in the repo | Review in P3 |

## Scenario Paths

**Happy path:**

> A person opens a board, signs in at Keycloak, returns to the same board, and sees their name.

**First-run path:**

> A new person registers an account at Keycloak, then lands on the board.

**Error / sad path:**

> A missing, expired, or forged token gets refused, and the page offers sign-in again.

**Cross-session continuity:**

> oidc-client-ts keeps the session in session storage and renews the token in the background. A reload stays signed in.

## Acceptance Criteria

- [ ] `sync-server` refuses a missing, expired, wrongly signed, or wrong-audience token.
- [ ] `sync-server` logs the user id of each accepted connection.
- [ ] A signed-out page offers sign-in. After sign-in, it shows the same board and the user's name.
- [ ] Sign-out returns the page to the signed-out state.
- [ ] Compose and CI run Keycloak 26.4 with the realm file, and CI runs the sign-in test.
