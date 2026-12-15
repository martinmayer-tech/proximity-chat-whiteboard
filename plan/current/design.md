# Design - 0000033-agent-token-page

## Feature
- Problem: people have no page to manage agent tokens.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty archived runs)
- Feature ID: 0000033-agent-token-page
- Discovery: see `plan/current/discovery.md`
- Version: 0.51.0 (`sync-server` 0.27.0, `canvas-web` 0.32.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: The token routes live on the sync server origin, port 1234. The page lives on another origin.
- Integrations: none.

## Architecture Layer
- Sync server: the token routes answer preflight and add an allow-origin header for allowed origins (ADR-0061).
- Page: a token client calls the routes with the sign-in token, and a panel shows them.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The panel holds a new token in memory only. The server allows only listed origins.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/token-routes.ts`, `src/sync-server/docs/openapi.yaml`, `src/canvas-web/src/agent-tokens.ts`, `src/canvas-web/src/TokenPanel.tsx`, `src/canvas-web/src/csp.ts`, `src/canvas-web/src/App.tsx`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the cross-origin answers, then the client, then the panel.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: cross-origin answers and the panel.
- Out: token editing.
- Deferred: nothing.

## Assumptions
- The sync HTTP origin matches its WebSocket host and port - impact if wrong: the client would call the wrong origin

## Risks
- A person copies a token into an unsafe place. Likelihood medium, impact low. Mitigation: The panel shows each token once only.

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
| REQ-001 - token-cors | ravintio-orchestrator | HTTP test against the server |
| REQ-002 - token-panel | ravintio-orchestrator | Unit test with a stand-in fetch |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 05:17 AM UTC
