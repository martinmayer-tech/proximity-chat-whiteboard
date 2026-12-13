# Design - 0000059-outage-answers

## Feature
- Problem: a key server or database outage answers `unauthorised`, so people get signed out and agents see a false bad token.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-one archived runs)
- Feature ID: 0000059-outage-answers
- Discovery: see `plan/current/discovery.md`
- Version: 0.32.0 (`sync-server` 0.21.0, `canvas-web` 0.20.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0007 fails closed. ADR-0036 signs out only on `unauthorised`.
- Integrations: none.

## Architecture Layer
- Token check: `auth.ts` maps jose errors about the token to `Unauthorised`. Key fetch failures and other errors become `AuthUnavailable` (ADR-0041).
- Agent check: a token store error becomes `AuthUnavailable`.
- WebSocket: `AuthUnavailable` refuses with reason `auth-unavailable`. The routes answer 503 `auth-unavailable`.
- Page: `notices.ts` gives `auth-unavailable` its own sentence. `signsOut` stays false for it.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The check still fails closed. Only the reason changes.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/auth.ts`, `src/sync-server/src/server.ts`, `src/sync-server/src/board-routes.ts`, `src/sync-server/src/token-routes.ts`, `src/sync-server/docs/openapi.yaml`, `src/canvas-web/src/notices.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the key outage, then the database outage, then the page sentence.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: outage answers on the WebSocket, the routes, and the page.
- Out: retries and the expiry claim.
- Deferred: nothing.

## Assumptions
- jose 6 marks token faults with its own error classes - impact if wrong: a token fault could read as an outage. The REQ-001 tests cover the main faults

## Risks
- A token fault reads as an outage and keeps a bad sign-in. Likelihood low, impact medium. Mitigation: the page keeps refusing the board until the token works, so nothing opens.
- Agents treat 503 as a stop. Likelihood low, impact low. Mitigation: agent-mcp passes the error code through.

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
| REQ-001 - key-outage | ravintio-orchestrator | A local key endpoint that fails on demand |
| REQ-002 - store-outage | ravintio-orchestrator | The flaky store from 0000057 with a failing token store |
| REQ-003 - outage-sentence | ravintio-orchestrator | Pure functions with unit tests |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:56 AM UTC
