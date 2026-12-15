# Design - 0000048-http-edge-answers

## Feature
- Problem: edge requests reach Hocuspocus or miss the documented answers.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-three archived runs)
- Feature ID: 0000048-http-edge-answers
- Discovery: see `plan/current/discovery.md`
- Version: 0.44.0 (`sync-server` 0.26.0)

## Product Layer
- User stories: US-001 to US-004 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0035 answers unknown API paths with a JSON 404. ADR-0023 serves the event stream.
- Integrations: none.

## Architecture Layer
- Upgrade: `onUpgrade` refuses any `/api/` path that the event stream doesn't take with 404 JSON (ADR-0054).
- Path: `pathOf` reads the path of an absolute-form request line.
- Cache: `/healthz` and `refuseUpgrade` send `Cache-Control: no-store`.
- Spec: the note writes list 415.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Stops Hocuspocus from taking sockets under `/api/`, and stops caches from keeping refusals.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/server.ts`, `src/sync-server/src/http.ts`, `src/sync-server/src/board-events.ts`, `src/sync-server/docs/openapi.yaml`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the upgrade refusal, the path, the cache header, then the spec.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: edge answers under `/api/` and on `/healthz`.
- Out: new routes.
- Deferred: nothing.

## Assumptions
- Board sync uses the root path only - impact if wrong: a client on another path would get 404 under `/api/` only

## Risks
- A client that upgrades under `/api/` for board sync breaks. Likelihood low, impact low. Mitigation: `canvas-web` and `agent-mcp` use the root path.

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
| REQ-001 - api-upgrade | ravintio-orchestrator | The agent harness with raw HTTP and WebSocket clients |
| REQ-002 - absolute-form | ravintio-orchestrator | The agent harness with raw HTTP and WebSocket clients |
| REQ-003 - no-store-edges | ravintio-orchestrator | The agent harness with raw HTTP and WebSocket clients |
| REQ-004 - spec-415 | ravintio-orchestrator | The agent harness with raw HTTP and WebSocket clients |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:14 AM UTC
