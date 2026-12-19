# Design - 0000075-credential-renewal

## Feature
- Problem: voice fetches TURN credentials once per join, so a long relayed call outlives them.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-nine archived runs)
- Feature ID: 0000075-credential-renewal
- Discovery: see `plan/current/discovery.md`
- Version: 0.60.0 (`canvas-web` 0.40.0)

## Product Layer
- User stories: US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: north star limit "Credential renewal". No server change.
- Integrations: the existing credential endpoint.

## Architecture Layer
- `turnSource` returns `{ servers, expiresAt }`, with `expiresAt` in epoch milliseconds or null.
- `VoiceMesh` schedules a renewal at 80 per cent of the remaining lifetime. It calls `setConfiguration` with the new servers on every live link, and new links use them too.
- A failed renewal keeps the old servers and tries again after 30 seconds, while the old credential lasts.
- `leave` clears the timer.
- The relay suite sets `TURN_TTL_SECONDS=60`, and coturn caps allocations at 30 seconds. A spec holds a relayed call for 75 seconds, then a third page joins.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Credentials stay in memory only.
- Cost boundary: about 100 seconds more CI time.

## Engineering Layer
- Stack: unchanged.
- Components: `turn-credentials.ts`, `voice.ts`, `playwright.turn.config.ts`, and `e2e-turn/` in `src/canvas-web/`. Also `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: source, then mesh renewal, then the relay run.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml
- .github/

## Scope
- In: renewal timer, `setConfiguration`, and a long relay run.
- Out: server changes and ICE restarts.
- Deferred: nothing.

## Assumptions
- Chromium refreshes a live allocation with credentials from `setConfiguration` - impact if wrong: the call drops after expiry. Renewal then needs an ICE restart. Checked in P2: coturn keeps a live allocation past expiry with or without renewal. A link opened after expiry fails without renewal, so the spec tests that.

## Risks
- coturn may reject a refresh with an expired username. Likelihood medium, impact high. Mitigation: the long relay run shows it at once.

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
| REQ-001 - renewal | ravintio-orchestrator | Vitest with fake timers |
| REQ-002 - long-relay-call | ravintio-orchestrator | Playwright relay suite |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 19 Dec 2026 @ 05:51 AM UTC
