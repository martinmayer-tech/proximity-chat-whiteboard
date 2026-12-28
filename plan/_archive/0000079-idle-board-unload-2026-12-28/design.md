# Design - 0000079-idle-board-unload

## Feature
- Problem: Nobody knows whether a board that no client uses always leaves the memory of `sync-server`, and nothing would show a leak.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-eight archived runs)
- Feature ID: 0000079-idle-board-unload
- Discovery: see `plan/current/discovery.md`
- Version: 0.81.0 (minor)

## Product Layer
- User stories:
  - US-001: As an operator, I want an idle board to leave memory. Then the heap follows the boards in use.
  - US-002: As a person, I want an unstored board to stay loaded. Then an outage loses no edit.
  - US-003: As a maintainer, I want tests that fail when an upgrade changes this. Then a leak never ships.
- Acceptance criteria confirmed: 4.
  - AC-001: a board leaves memory within 1 second after its last person, agent call, or event stream ends.
  - AC-002: a board whose last store failed stays loaded, and leaves after a retry stores it, with every edit.
  - AC-003: a board whose reset is in progress stays loaded, and leaves after the reset ends, also after a failed one.
  - AC-004: the soak ends with no board loaded once every client has left.
- Constraints: ADR-0078 and ADR-0092.
- Integrations: none.

## Architecture Layer
- `SyncServer` gains `openBoards()`, the number of boards in memory.
- The server sets `unloadImmediately: true` itself, so a new default in Hocuspocus can't change it.
- No new timer and no new unload path.
- Latency, availability, and scalability targets: none.
- Security: a person can't fill the memory with boards that they left.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server`.
- Data ownership: unchanged.
- Configuration: none.
- Deployment: unchanged.
- API versioning: no route changes.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: a limit on the number of boards in use, and a public metric.
- Deferred: nothing.

## Assumptions
- A socket that vanishes without a close ends within a minute - impact if wrong: its board stays loaded for longer.

## Risks
- A board that people leave and open again loads from PostgreSQL each time. Likelihood low, impact low. Mitigation: this is the behaviour today.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - idle-unload | ravintio-orchestrator | Inline: one setting, one counter, and the tests |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 02:59 AM UTC
