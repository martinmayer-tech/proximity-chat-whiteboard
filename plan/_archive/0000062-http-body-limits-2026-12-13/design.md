# Design - 0000062-http-body-limits

## Feature
- Problem: an oversized body often gets a reset instead of 413, and the spec counts text in another unit than the server.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-four archived runs)
- Feature ID: 0000062-http-body-limits
- Discovery: see `plan/current/discovery.md`
- Version: 0.35.0 (`sync-server` 0.23.0, `agent-mcp` 0.3.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0023 caps note bodies. ADR-0024 makes the agent tools follow `openapi.yaml`.
- Integrations: none.

## Architecture Layer
- Body reader: `readJson` keeps reading past the cap without storing, then answers 413 (ADR-0044).
- Drain cap: past 1 MiB, the reader destroys the request.
- Text unit: `openapi.yaml` and `agent-mcp` say that note text counts UTF-16 code units.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The drain cap bounds the bytes a client can make the server read.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/http.ts`, `src/sync-server/docs/openapi.yaml`, `src/agent-mcp/src/tools.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the body reader, then the text unit.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- src/agent-mcp/
- docs/
- plan/
- product.yml

## Scope
- In: the body reader and the text unit.
- Out: a code point limit and streaming bodies.
- Deferred: nothing.

## Assumptions
- Clients wait for the response while they send - impact if wrong: a client that stops reading would still see a reset past 1 MiB. Fetch and curl read while they send

## Risks
- Draining lets a client hold a connection while it sends up to 1 MiB. Likelihood low, impact low. Mitigation: the server's request timeout still applies.
- Clients that check text by code points still send too much. Likelihood medium, impact low. Mitigation: the spec text and the tool description now name the unit.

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
| REQ-001 - oversized-body | ravintio-orchestrator | Fetch and a raw keep-alive agent against the harness |
| REQ-002 - text-unit | ravintio-orchestrator | A spec read and two calls against the harness |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 12:42 PM UTC
