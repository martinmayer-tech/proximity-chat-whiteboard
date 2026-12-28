# Design - 0000121-whiteboard-on-service

## Feature
- Problem: The whiteboard still carries its own voice over direct browser links. Each person hears at most 8 others, and `sync-server` relays signals and mints relay credentials.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighty-two archived runs)
- Feature ID: 0000121-whiteboard-on-service
- Discovery: see `plan/current/discovery.md`
- Version: 0.85.0 (minor)

## Product Layer
- User stories:
  - US-001: As a person on a board, I want to hear everyone near me, not 8 of them.
  - US-002: As a board owner, I want a removed member to lose voice at once.
  - US-003: As an operator, I want one voice system to run.
- Acceptance criteria confirmed: 6.
  - AC-001: everyone in range on a board hears each other, up to the nearest 20.
  - AC-002: only a member gets a ticket for a board's space, and a removal ends voice.
  - AC-003: people out of voice see who is in voice, as before.
  - AC-004: each behaviour of voice that people notice has a test on the new path, in the engines that had one.
  - AC-005: the old voice leaves no code, setting, or CI step.
  - AC-006: a board with no sign-in, or a server with no service, says why voice is off.
- Constraints: ADR-0091, ADR-0093, ADR-0100, and ADR-0102.
- Integrations: proximity-server and LiveKit.

## Architecture Layer
- `canvas-web` joins the space `board:{id}` through `proximity-client` once the board is open.
- `sync-server` gives a member a ticket, which it gets from the service with its own service account.
- The direct links, the signal relay, and the relay credentials go.
- Latency target: the same as before, with sound within 3 seconds of a join.
- Availability: a service outage stops voice only. Boards keep working.
- Security: `sync-server` checks membership again after the ticket arrives.
- Cost boundary: no new container.

## Engineering Layer
- Stack: as in the north star.
- Components: `canvas-web`, `sync-server`, and `board-model`.
- Data ownership: unchanged. `sync-server` owns members, and `proximity-server` owns live voice places.
- Configuration: `PROXIMITY_URL`, `PROXIMITY_CLIENT_ID`, `PROXIMITY_CLIENT_SECRET`, `OIDC_TOKEN_URL`, `VITE_PROXIMITY_URL`, and `VITE_LIVEKIT_URL`.
- Deployment: the Compose stack.
- API versioning: one new route under `/api/v1`, and one removed.

## Component Paths
- src/canvas-web/
- src/sync-server/
- src/board-model/
- src/proximity-client/
- src/proximity-server/
- deploy/
- docker-compose.yml
- .github/
- package.json
- pnpm-lock.yaml
- eslint.config.js
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: text messages on the whiteboard, and the setup on a shared server.
- Deferred: none.

## Assumptions
- Every board that needs voice has sign-in on - impact if wrong: a local stack without sign-in has no voice.

## Risks
- A voice behaviour gets lost in the move. Likelihood medium, impact medium. Mitigation: the plan lists each old voice test and its new form.
- A ticket issued beside a removal lets the person back in. Likelihood low, impact high. Mitigation: a second membership check after the ticket arrives.
- Networks that need a relay lose voice until LiveKit has one. Likelihood medium, impact medium. Mitigation: the upgrade notes say so, and row 91 sets it up.

## Dependencies
- Upstream: none.
- Downstream: rows 91 and 92.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - space-tickets | ravintio-orchestrator | Inline: one new route |
| REQ-002 - board-voice | ravintio-orchestrator | Inline: page change |
| REQ-003 - one-voice-system | ravintio-orchestrator | Inline: removal and CI |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 07:58 AM UTC
