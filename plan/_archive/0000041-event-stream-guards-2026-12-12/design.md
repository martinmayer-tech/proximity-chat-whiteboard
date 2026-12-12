# Design - 0000041-event-stream-guards

## Feature
- Problem: one frame stops `sync-server`, streams per token have no cap, and the token cap breaks under parallel issues.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty archived runs)
- Feature ID: 0000041-event-stream-guards
- Discovery: see `plan/current/discovery.md`
- Version: 0.21.0 (`sync-server` 0.15.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0022 fixes the cap of 50 live tokens. ADR-0023 fixes the stream contract.
- Integrations: none.

## Architecture Layer
- Stream errors: each stream socket logs an `error` event at `warn` once, and `ws` closes it.
- Inbound frames: the first frame of any size closes the stream with 1008 `no-messages`.
- Stream cap: a token holds at most 5 open streams. The next upgrade gets 429 `too-many-streams` (ADR-0029).
- Token cap: the store counts and inserts in one step. PostgreSQL takes a transaction lock on the owner first.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No new input reaches SQL outside parameters.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` `board-events.ts`, `token-routes.ts`, `token-store.ts`, `storage.ts`, and docs.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the error listener, then the frame rule, then the stream cap, then the token cap.
- Deployment: unchanged.
- API versioning: `openapi.yaml` gains the 429 `too-many-streams` code on the events route.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the error listener, the frame rule, the stream cap, and the token cap.
- Out: the revoke race (backlog 0000040) and Hocuspocus caps.
- Deferred: nothing.

## Assumptions
- `ws` closes a socket after it emits `error` - impact if wrong: the stream stays half open. REQ-001 checks the close code.
- `pg_advisory_xact_lock` holds until the transaction ends - impact if wrong: the race stays. REQ-004 runs 80 parallel issues.

## Risks
- A client library sends pings as frames. Likelihood low, impact low. Mitigation: `ws` handles control frames itself, so only data frames close the stream.
- The lock slows token issues. Likelihood low, impact low. Mitigation: one lock per owner, held for one count and one insert.

## Dependencies
- Upstream: none.
- Downstream: `agent-mcp` opens no streams.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - stream-errors | ravintio-orchestrator | WebSocket frames on a real server |
| REQ-002 - stream-frames | ravintio-orchestrator | WebSocket frames on a real server |
| REQ-003 - stream-cap | ravintio-orchestrator | Upgrades on a real server |
| REQ-004 - token-cap-race | ravintio-orchestrator | Parallel HTTP on PostgreSQL and the memory store |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 09:38 AM UTC
**Date:** 2026-12-12T09:38:31Z
