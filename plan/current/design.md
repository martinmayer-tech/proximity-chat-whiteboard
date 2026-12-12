# Design - 0000035-api-edge-fixes

## Feature
- Problem: wrong API paths get 200, header case refuses valid requests, memory boards vanish, and `agent-mcp` takes unusable URLs.
- Adoption mode: standard-iterative (signal: `src/` holds four components and nineteen archived runs)
- Feature ID: 0000035-api-edge-fixes
- Discovery: see `plan/current/discovery.md`
- Version: 0.20.0 (`sync-server` 0.14.0, `agent-mcp` 0.1.1)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0005 keeps boards in PostgreSQL when `DATABASE_URL` holds a value. ADR-0023 fixes the error codes.
- Integrations: none.

## Architecture Layer
- Fallback: `onRequest` answers 404 `not-found` as JSON for any `/api/` path that no route took. `/healthz` answers 405 `method-not-allowed` to methods other than `GET` and `HEAD`.
- Header rules: the media type check and the bearer scheme ignore letter case, as RFC 9110 says.
- Memory store: without `DATABASE_URL`, the Hocuspocus database extension stores each board's state in a map inside the process (ADR-0027). Agent reads use the same map.
- URL rule: `agent-mcp` refuses a `BOARD_API_URL` with a query, a fragment, a user name, or a password.
- Latency, availability, and scalability targets: unchanged.
- Security: the fallback sends `Cache-Control: no-store` like every route. Data class: internal.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` `server.ts`, `http.ts`, `storage.ts`, and docs. `agent-mcp` `config.ts` and docs.
- Data ownership: unchanged. `sync-server` owns the memory map.
- Configuration: none new.
- Dependency order: the fallback, then the header rules, then the memory store, then the URL rule.
- Deployment: unchanged. Compose sets `DATABASE_URL`.
- API versioning: error codes stay as `openapi.yaml` lists them.

## Component Paths
- src/sync-server/
- src/agent-mcp/
- docs/
- plan/
- product.yml

## Scope
- In: the API fallback, the `/healthz` methods, the header rules, the memory store, and the URL rule.
- Out: the Hocuspocus answer outside `/api/` and `/healthz`, and a memory size limit.
- Deferred: nothing.

## Assumptions
- Hocuspocus calls the database extension's `store` before it unloads a board - impact if wrong: memory boards still vanish. REQ-003 tests a board after its last connection closes.

## Risks
- Memory mode holds every board until a restart. Likelihood medium, impact low. Mitigation: memory mode is for tests and local runs, and each board stays under 4 MiB.
- A test relies on a memory board vanishing. Likelihood low, impact low. Mitigation: the full suite runs in P2.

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
| REQ-001 - api-fallback | ravintio-orchestrator | HTTP on a real server |
| REQ-002 - header-case | ravintio-orchestrator | HTTP on a real server |
| REQ-003 - memory-boards | ravintio-orchestrator | Hocuspocus providers and HTTP on a real server |
| REQ-004 - mcp-url-rules | ravintio-orchestrator | Pure settings rules with Vitest |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 09:18 AM UTC
