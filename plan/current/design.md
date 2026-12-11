# Design - 0000003-oidc-sign-in

## Feature
- Problem: any client that reaches `sync-server` can read and write any board, and no connection has a user.
- Adoption mode: standard-iterative (signal: `src/` holds three components and two archived runs)
- Feature ID: 0000003-oidc-sign-in
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)
- Version: 0.3.0 (new capability, minor bump)

## Product Layer
- User stories:
  - US-001: As a board owner, I want sync-server to refuse clients without a valid token, so that only signed-in people reach boards.
  - US-002: As a person, I sign in through Keycloak and see my name on the board, so that others can tell who I am later.
  - US-003: As a developer, I start Keycloak with the stack and CI tests sign-in against it, so that sign-in stays tested.
- Acceptance criteria confirmed: 5 (see `plan/current/feature-brief.md`)
- Constraints: the north-star Limits table fixes oidc-client-ts, Keycloak 26.4, and jose.
- Integrations: Keycloak 26.4 realm `whiteboard`.

## Architecture Layer
- Latency target: with cached keys, a token check adds under 50 ms at connect.
- Availability target: deferred. A local stack has no SLO.
- Security: OpenID Connect authorisation code flow with PKCE. `canvas-web` is a public client with no secret. An audience mapper adds `sync-server` to each access token. `sync-server` checks signature, issuer, audience, and expiry with jose against the realm JWKS. It refuses a bad token with reason `unauthorised` before the document loads. Data class: internal. Personal data: the user id and display name.
- Fail closed: `sync-server` refuses to start without `OIDC_ISSUER`, unless `AUTH_DISABLED=true`. That mode logs a warning line.
- Credentials: the realm file holds no users and no secrets. Compose takes the Keycloak admin password from the environment and refuses to start without it. Tests create users with random passwords at run time.
- Data privacy: `sync-server` logs the user id, never the token or the name.
- Observability: the `connect` log line gains `userId`. A refused token logs `refused` with reason `unauthorised`.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged, plus `jose` in `sync-server`, `oidc-client-ts` in `canvas-web`, and Keycloak 26.4 in Compose.
- Components:
  - `sync-server`: checks each connection's access token and keeps the user in the connection context.
  - `canvas-web`: signs people in and out, shows the user's name, and sends the access token to `sync-server`.
  - `board-model`: unchanged.
- Data ownership: Keycloak owns user accounts. `sync-server` keeps the connection user in memory. `canvas-web` keeps the OIDC session in session storage.
- Configuration: `sync-server` reads `OIDC_ISSUER`, `OIDC_AUDIENCE` (default `sync-server`), `OIDC_JWKS_URL` (default from the issuer), and `AUTH_DISABLED`. `canvas-web` reads `VITE_OIDC_AUTHORITY` and `VITE_OIDC_CLIENT_ID` at build time. With no authority, it skips sign-in.
- Realm: `deploy/keycloak/whiteboard-realm.json` defines realm `whiteboard`, public client `canvas-web` with PKCE S256, redirect URIs on ports 5173 and 5174, self-registration, and the audience mapper.
- Dependency order: `sync-server` token checks, then `canvas-web` sign-in, then Compose and CI.
- Deployment: Compose adds service `keycloak` (quay.io/keycloak/keycloak:26.4) in `start-dev` mode with the realm import, on 127.0.0.1:8080. `KC_HOSTNAME` fixes the issuer at `http://localhost:8080`.
- API versioning: not applicable.

## Component Paths
- src/board-model/
- src/sync-server/
- src/canvas-web/
- deploy/
- docs/
- plan/
- .github/workflows/
- product.yml
- package.json
- pnpm-lock.yaml
- docker-compose.yml

## Scope
- In: token checks with an explicit dev mode, browser sign-in and sign-out with the user's name, the realm file, Keycloak in Compose and CI.
- Out: agent tokens and `/api/v1`, roles and board permissions, token refresh on a live socket.
- Deferred: nothing.

## Assumptions
- Keycloak 26.4.7 runs from its release archive on Java 21 in the session - impact if wrong: the sign-in e2e test runs only in CI.
- A GitHub-hosted runner starts Keycloak with `docker run` - impact if wrong: CI downloads the release archive instead.

## Risks
- Issuer mismatch between browser and container URLs. Likelihood medium, impact high. Mitigation: `KC_HOSTNAME` fixes the issuer, and `OIDC_JWKS_URL` points at the internal host.
- Slow Keycloak start in CI. Likelihood medium, impact low. Mitigation: wait on the realm discovery URL with a time limit.
- A test user's password leaks into logs. Likelihood low, impact low. Mitigation: random passwords from environment variables, never printed.

## Dependencies
- Upstream: 0000002-board-persistence.
- Downstream: 0000004-live-named-cursors reads the user's name.
- Approved dependencies: jose 6.3.1, oidc-client-ts 3.5.0.
- Approved tool dependencies: Keycloak 26.4 container image and release archive.
- Build target note: local checks use host binaries for PostgreSQL and Keycloak, and CI uses containers (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - checked-connections | ravintio-implement | Server checks with integration tests against a local key set |
| REQ-002 - browser-sign-in | ravintio-implement | Browser flow with a Playwright test against Keycloak |
| REQ-003 - stack-keycloak | ravintio-implement | Compose, realm, and workflow files with a CI run |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 01:40 AM UTC
