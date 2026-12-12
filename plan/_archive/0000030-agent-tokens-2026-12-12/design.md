# Design - 0000030-agent-tokens

## Feature
- Problem: agents have no token of their own. A borrowed sign-in token reaches every board and can't be revoked alone.
- Adoption mode: standard-iterative (signal: `src/` holds three components and fifteen archived runs)
- Feature ID: 0000030-agent-tokens
- Discovery: see `plan/current/discovery.md`
- Version: 0.16.0 (new routes and a new table in `sync-server`, minor bump to 0.12.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0005 stores data in PostgreSQL. ADR-0007 checks sign-in tokens with jose and fails closed.
- Integrations: none new. People use their Keycloak access token.

## Architecture Layer
- Token format: a JWT signed with HS256 by `AGENT_TOKEN_SECRET` (ADR-0022). Claims: `iss` `sync-server`, `aud` `agent`, `sub` the owner, `jti` the token id, `boards`, `access`, and `exp`.
- Token record: the `agent_tokens` table holds the id, owner, name, boards, access, and dates. It never holds the token.
- Check: jose verifies the signature, issuer, audience, and expiry. The store then confirms the record exists and has no `revoked_at`.
- Routes: `POST`, `GET`, and `DELETE /api/v1/agent-tokens[/{id}]` in the Hocuspocus `onRequest` hook. `src/sync-server/docs/openapi.yaml` describes them.
- Route callers: a person with a Keycloak bearer token. An agent token can't manage tokens.
- Scope: up to 20 board ids per token, and access `read` or `write`. A `read` connection gets `connectionConfig.readOnly`.
- Limits: a name of 1 to 64 characters, an expiry of 1 to 90 days, and a 4 KiB request body. The default expiry is 30 days.
- Each person holds at most 50 live tokens.
- WebSocket: `onAuthenticate` sends an HS256 token to the agent check and any other token to the Keycloak check. Out of scope means reason `unauthorised`.
- Revocation: a revoke closes each open connection of that token with code 4401 and reason `token-revoked`.
- Off switch: without `AGENT_TOKEN_SECRET`, the routes answer 503 and the WebSocket refuses HS256 tokens.
- Performance target: a revoke closes open connections within 1 second.
- Security: the secret needs at least 32 characters. Responses with a token send `Cache-Control: no-store`. A request with a disallowed `Origin` gets 403. Data class: internal.
- Observability: each issue and revoke logs the owner and token id, never the token.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `sync-server` only: `agent-tokens.ts`, `token-store.ts`, `token-routes.ts`, `server.ts`, `storage.ts`, `main.ts`, and migration `0002`.
- Data ownership: `sync-server` owns `agent_tokens`.
- Configuration: `AGENT_TOKEN_SECRET`, optional. Compose leaves it unset.
- Dependency order: the token rules, then the store, then the routes, then the WebSocket check, then docs.
- Deployment: migration `0002` runs at start, as `0001` does.
- API versioning: the routes start at `/api/v1`.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the token rules, the store and migration, the routes with an OpenAPI spec, and agent tokens on the WebSocket.
- Out: board routes for agents (row 17) and the MCP server (row 18).
- Deferred: a token page in `canvas-web` (backlog 0000033).

## Assumptions
- Hocuspocus applies `connectionConfig.readOnly` from `onAuthenticate` to every message of that connection - impact if wrong: a read token could edit, so the test checks it.

## Risks
- A leaked secret lets anyone mint tokens. Likelihood low, impact high. Mitigation: each token also needs a live record, and a new secret voids every token.
- A token outlives its owner's account. Likelihood medium, impact medium. Mitigation: every token expires within 90 days.

## Dependencies
- Upstream: 0000002 board persistence, 0000003 sign-in.
- Downstream: 0000031 agent API, 0000032 agent MCP.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - token-rules | ravintio-orchestrator | Pure rules with jose and Vitest |
| REQ-002 - token-store | ravintio-orchestrator | Migration and a store tested against PostgreSQL |
| REQ-003 - token-routes | ravintio-orchestrator | HTTP routes on a real server |
| REQ-004 - agent-connections | ravintio-orchestrator | WebSocket checks with a real provider |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:51 AM UTC
