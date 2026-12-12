# Design - 0000042-presence-ownership

## Feature
- Problem: one person can take over another's awareness client id, malformed states throw, and agents can join voice.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-two archived runs)
- Feature ID: 0000042-presence-ownership
- Discovery: see `plan/current/discovery.md`
- Version: 0.23.0 (`sync-server` 0.17.0, `board-model` 0.9.1)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0008 stamps presence on the server. ADR-0009 relays signals only between voice peers.
- Integrations: none.

## Architecture Layer
- Ownership: the presence hook drops any state or removal for a client id that another connection on the board holds (ADR-0031). The first holder keeps it until it leaves.
- Signals: with ownership held, `from` and the target lookup each name one connection. No relay change.
- Malformed states: `stampPresence` returns `undefined` for a state that isn't a plain object, so the hook drops it as `malformed`.
- Agents: the stamp sets `voice` to null for a connection with an agent token. The relay's voice check then drops every signal to or from an agent.
- Latency, availability, and scalability targets: unchanged. The ownership check reads each connection's client set once per state.
- Security: data class internal. This closes an impersonation path.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` `presence.ts`. `board-model` `presence.ts`. Docs for both.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the type check, then ownership, then the agent stamp.
- Deployment: unchanged.
- API versioning: `stampPresence` accepts `unknown`, which widens its input type.

## Component Paths
- src/sync-server/
- src/board-model/
- docs/
- plan/
- product.yml

## Scope
- In: client id ownership, the type check, and the agent stamp.
- Out: the colour check (backlog 0000053) and voice limits (row 0000036).
- Deferred: nothing.

## Assumptions
- Hocuspocus records a client id for a connection only when its state applies - impact if wrong: a dropped state still moves the owner. REQ-001 checks Carol's view and the signal `from`.

## Risks
- A browser reload reuses its client id before the old socket closes. Likelihood low, impact low. Mitigation: Yjs picks a new random client id for each document, and the old socket's close frees the id.
- Board-wide checks cost time with many connections. Likelihood low, impact low. Mitigation: one set lookup per connection per state.

## Dependencies
- Upstream: none.
- Downstream: `canvas-web` reads presence through `readPresence`, and this run leaves it as it stands.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - malformed-presence | ravintio-orchestrator | A pure function and a real server |
| REQ-002 - client-id-ownership | ravintio-orchestrator | Raw awareness messages on a real server |
| REQ-003 - agents-out-of-voice | ravintio-orchestrator | Agent connections on a real server |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 10:07 AM UTC
