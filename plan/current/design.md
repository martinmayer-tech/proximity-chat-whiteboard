# Design - 0000093-sync-request-caps

## Feature
- Problem: a client can make `sync-server` encode the whole board again and again, and pile the replies on a socket it never reads. One socket can also open many board connections.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-one archived runs)
- Feature ID: 0000093-sync-request-caps
- Discovery: see `plan/current/discovery.md`
- Version: 0.72.0 (minor)

## Product Layer
- User stories: US-001: As an operator, I want sync requests and connections capped. Then one client cannot fill server memory with board copies.
- Acceptance criteria confirmed: 4.
  - AC-001: a socket that sends more than 10 sync requests in 10 seconds closes with `sync-rate-limited`. A person gets 30 across sockets.
  - AC-002: a sync request on a socket that holds more unsent bytes than the board cap closes with `slow-reader`.
  - AC-003: a ninth board connection on one socket, or a thirty-third for one person, closes with `too-many-connections`.
  - AC-004: the anonymous id with auth off skips the person caps, so the soak keeps its 100 clients.
- Constraints: ADR-0009 (rate caps), ADR-0016 (size cap), ADR-0030, ADR-0031, ADR-0088.
- Integrations: none.

## Architecture Layer
- `beforeSync` checks step 1 before Hocuspocus encodes the reply. A refusal closes that board connection with code 4429.
- The socket cap keys on the `ws` socket, so connections that come and go on one socket share it.
- `connected` counts connections per socket id and per person, and the connection close releases both.
- Latency, availability, and scalability targets: unchanged.
- Security: bounds the memory and CPU that one client or one account can make the server spend on board copies.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server`.
- Data ownership: unchanged.
- Configuration: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the criteria above.
- Out: A page message for the new close reasons. The page reconnects as for any drop. Caps on awareness queries, which answer with small states.
- Deferred: nothing.

## Assumptions
- An honest page sends one step 1 per board connection - impact if wrong: a page that reconnects often meets the cap and reconnects later.
- The `ws` socket exposes `bufferedAmount` - impact if wrong: the slow-reader check never fires, and the test fails.

## Risks
- A page with many tabs meets the person cap. Likelihood low, impact low. Mitigation: The cap allows 32 connections and 30 requests in 10 seconds.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: no Docker daemon here (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - sync-request-cap | ravintio-orchestrator | Inline: a beforeSync check |
| REQ-002 - connection-cap | ravintio-orchestrator | Inline: a connected-hook count |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 25 Dec 2026 @ 10:19 AM UTC
