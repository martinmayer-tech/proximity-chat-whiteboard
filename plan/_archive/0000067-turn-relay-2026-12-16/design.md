# Design - 0000067-turn-relay

## Feature
- Problem: voice has no relay, so blocked networks can't connect.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-two archived runs)
- Feature ID: 0000067-turn-relay
- Discovery: see `plan/current/discovery.md`
- Version: 0.53.0 (`canvas-web` 0.34.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: `VITE_ICE_SERVERS` already takes TURN servers. A browser TURN credential is visible to page users.
- Integrations: none.

## Architecture Layer
- Voice: `VITE_ICE_POLICY` sets `iceTransportPolicy`, and stats report the path type (ADR-0065).
- Compose: a `turn` profile runs coturn with a password from the environment.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The TURN password comes from the environment, never the repo. Page users can read it, so it suits test and private hosts.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/voice.ts`, `docker-compose.yml`, `src/canvas-web/playwright.turn.config.ts`, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the policy and stats, then Compose, then the relay suite.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the relay policy, Compose service, and suite.
- Out: short-lived credentials.
- Deferred: nothing.

## Assumptions
- coturn relays on 127.0.0.1 in CI - impact if wrong: the relay suite would need host networking

## Risks
- Page users can read the TURN password. Likelihood medium, impact medium. Mitigation: Use it on test and private hosts, and file short-lived credentials as follow-up.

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
| REQ-001 - relay-policy | ravintio-orchestrator | Vitest and Playwright |
| REQ-002 - relay-call | ravintio-orchestrator | Vitest and Playwright |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 16 Dec 2026 @ 09:15 PM UTC
