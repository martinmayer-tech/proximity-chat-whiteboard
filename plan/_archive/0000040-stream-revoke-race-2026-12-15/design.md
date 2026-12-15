# Design - 0000040-stream-revoke-race

## Feature
- Problem: a revoke during a stream upgrade leaves that stream open.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-two archived runs)
- Feature ID: 0000040-stream-revoke-race
- Discovery: see `plan/current/discovery.md`
- Version: 0.43.0 (`sync-server` 0.25.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0023 serves the event stream. ADR-0042 closes a revoked token's sockets with 4401.
- Integrations: none.

## Architecture Layer
- Check: after `start` registers the socket, the stream checks the token again (ADR-0053).
- A failed check closes the socket with 4401 `token-revoked`.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Closes a window where a revoked token keeps reading a board.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/board-events.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the second check only.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the second stream check.
- Out: the Hocuspocus WebSocket window.
- Deferred: nothing.

## Assumptions
- A revoke writes the store before it closes sockets - impact if wrong: the second check could read a live record. The revoke close then finds the socket

## Risks
- The second check doubles token reads per stream. Likelihood low, impact low. Mitigation: the cap holds each token to 5 streams.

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
| REQ-001 - stream-recheck | ravintio-orchestrator | The agent harness with a wrapped token store |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:05 AM UTC
