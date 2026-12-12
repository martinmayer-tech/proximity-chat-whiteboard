# Design - 0000024-voice-peer-cap

## Feature
- Problem: a crowd in one place makes each browser hold one link per person in range, with no bound (S-501).
- Adoption mode: standard-iterative (signal: `src/` holds three components and nine archived runs)
- Feature ID: 0000024-voice-peer-cap
- Discovery: see `plan/current/discovery.md`
- Version: 0.10.0 (new link rule in `canvas-web`, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0009 sets the lower client id as the offerer. ADR-0011 sets the radii and the shared voice positions.
- Integrations: WebRTC.

## Architecture Layer
- Cap: `MAX_VOICE_LINKS = 8` in `range.ts`. A group of up to 9 people still links fully.
- Nearest set: a client's 8 nearest voice peers within the close radius. Ties fall to the lower client id.
- Link rule: `meshLinks(own, positions, linked, cap)` returns the peers to link. A peer qualifies when `keepLink` holds, and each end is in the other's nearest set.
- Agreement: both ends compute both nearest sets from the same awareness positions, so both reach the same answer.
- Answerer: `onSignal` accepts a new offer only when `meshLinks` with the offerer counted as linked includes it.
- Test hook: `window.__voice.setLinkCap(n)` sets the cap for one page, and `window.__voice.clientId()` reads its awareness id.
- Rule cost target: under 1 ms for 50 voice peers.
- Security: closes S-501. No server code change. Data class: internal.
- Observability: none new.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `canvas-web` only: `range.ts`, `voice.ts`, and `App.tsx`.
- Data ownership: unchanged.
- Configuration: none new. The cap is a constant.
- Dependency order: the rule, then the mesh, then docs.
- Deployment: unchanged.
- API versioning: none. The awareness state does not change.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the cap, the mutual nearest rule, the answerer check, and the test hooks.
- Out: a marker for voices left out, and a cap by device power.
- Deferred: nothing.

## Assumptions
- Awareness gives each end the same positions within 500 ms - impact if wrong: an offer waits for the next awareness update.

## Risks
- A link flaps when two peers swap rank at the edge of the nearest set. Likelihood medium, impact low. Mitigation: ties fall to the client id, and the range gap still applies.
- A member of a group larger than 9 drops out of some links. Likelihood low, impact medium. Mitigation: each person keeps the 8 nearest voices.

## Dependencies
- Upstream: 0000007 range rules and 0000023 tests.
- Downstream: none on the roadmap.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - link-cap-rule | ravintio-orchestrator (light run) | Pure function with Vitest tests |
| REQ-002 - capped-mesh | ravintio-orchestrator (light run) | Mesh wiring with a Playwright test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 01:11 AM UTC
