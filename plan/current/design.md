# Design - 0000084-peer-input-bounds

## Feature
- Problem: peers and the board API can hand the page or the agent values of any size. Long names, far note positions, and large bodies cost memory and break layout.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-six archived runs)
- Feature ID: 0000084-peer-input-bounds
- Discovery: see `plan/current/discovery.md`
- Version: 0.67.0 (minor)

## Product Layer
- User stories: US-001: As a person on a board, I want peer values bounded. Then a hostile peer or server can't flood my page or my agent.
- Acceptance criteria confirmed: 4.
  - AC-001: presence names past 64 characters get cut, and ids past 128 characters get refused.
  - AC-002: note positions past 1e9 in either axis get refused on write and skipped on read.
  - AC-003: `agent-mcp` refuses a response body past 8 MiB with `bad-response`.
  - AC-004: `agent-mcp` refuses a note that breaks the `board-model` limits with `bad-response`.
- Constraints: ADR-0008, ADR-0024, ADR-0034, ADR-0051, ADR-0084.
- Integrations: none new.

## Architecture Layer
- `board-model` exports `MAX_NAME_LENGTH` 64, `MAX_ID_LENGTH` 128, and `POSITION_LIMIT` 1e9.
- `stampPresence` and `readPresence` cut the name and refuse a long id.
- `assertPosition` and `readNote` check the position limit.
- `readBody` reads the body as a stream and stops past `MAX_RESPONSE_BYTES`.
- The `agent-mcp` note schema reuses the `board-model` limits and patterns.
- The dead `notes.ts` branch goes. Its type narrowing stays through a null check.
- Latency, availability, and scalability targets: unchanged.
- Security: bounds hostile peer and server input. No new data.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `board-model` and `agent-mcp`.
- Data ownership: unchanged.
- Configuration: none.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/board-model/
- src/agent-mcp/
- docs/
- plan/
- product.yml
- CHANGELOG.md

## Scope
- In: the four criteria above, with unit tests for each.
- Out: voice signal limits (row 68).
- Deferred: nothing.

## Assumptions
- No stored note sits past 1e9 - impact if wrong: such a note vanishes from the page. The e2e suite places notes near zero.
- Keycloak names stay under 64 characters for real people - impact if wrong: a long name shows cut.

## Risks
- A board with a far note loses it from view. Likelihood low, impact low. Mitigation: the limit matches the cursor limit, which no one has hit.
- A streamed read changes the error path. Likelihood low, impact low. Mitigation: tests cover stall, overflow, and bad JSON.

## Dependencies
- Upstream: none.
- Downstream: `canvas-web` and `sync-server` read the new limits through `board-model`.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - peer-value-bounds | ravintio-orchestrator | Inline: presence and note checks |
| REQ-002 - agent-response-bounds | ravintio-orchestrator | Inline: body cap and note schema |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 09:53 PM UTC
