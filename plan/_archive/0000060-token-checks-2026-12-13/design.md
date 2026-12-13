# Design - 0000060-token-checks

## Feature
- Problem: a revoked or unbounded token can keep working, and the revoke and token id path answer with the wrong code.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-two archived runs)
- Feature ID: 0000060-token-checks
- Discovery: see `plan/current/discovery.md`
- Version: 0.33.0 (`sync-server` 0.22.0)

## Product Layer
- User stories: US-001 to US-004 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0022 closes a revoked token's connections. ADR-0041 keeps outages apart from token faults.
- Integrations: none.

## Architecture Layer
- Note routes: a write checks the agent token again after its body arrives (ADR-0042).
- Token check: `requiredClaims: ["exp"]` on person tokens and agent tokens.
- Revoke: the server closes each revoked agent's WebSocket with 4401 `token-revoked`.
- Token id path: the pattern ignores case, and a method other than DELETE answers 405.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Each change narrows what a token can do. None widens access.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/board-routes.ts`, `src/sync-server/src/auth.ts`, `src/sync-server/src/agent-tokens.ts`, `src/sync-server/src/server.ts`, `src/sync-server/src/token-routes.ts`, `src/sync-server/docs/openapi.yaml`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the revoke race, then the expiry claim, then the close code, then the id path.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the revoke race, the expiry claim, the close code, and the id path.
- Out: token refresh and person token revokes.
- Deferred: nothing.

## Assumptions
- Keycloak always sets `exp` on access tokens - impact if wrong: people would get refused. Keycloak sets `exp` on every access token

## Risks
- A write still lands in the gap between the second check and the edit. Likelihood low, impact low. Mitigation: the gap is one board open with no network wait.
- Closing the socket drops other boards on the same agent socket. Likelihood low, impact low. Mitigation: an agent socket carries only that agent's boards.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - revoke-mid-request | ravintio-orchestrator | A raw HTTP request that holds its body |
| REQ-002 - required-expiry | ravintio-orchestrator | The local key server signs a token with no expiry |
| REQ-003 - revoke-close | ravintio-orchestrator | A raw WebSocket client sees the close code |
| REQ-004 - token-id-path | ravintio-orchestrator | HTTP calls against the harness |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 12:18 PM UTC
