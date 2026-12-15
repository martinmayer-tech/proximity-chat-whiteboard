# Design - 0000054-voice-same-user-tabs

## Feature
- Problem: two tabs of one person open a voice call to each other.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-five archived runs)
- Feature ID: 0000054-voice-same-user-tabs
- Discovery: see `plan/current/discovery.md`
- Version: 0.46.0 (`canvas-web` 0.27.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: Anonymous people get the user id `anonymous-{clientId}`, so each tab differs.
- Integrations: none.

## Architecture Layer
- Voice: `voicePeers` takes the own user id and skips matching peers (ADR-0056).
- Sync: `Sync` carries `userId` from the sign-in subject.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/voice.ts`, `src/canvas-web/src/sync.ts`, `src/canvas-web/src/App.tsx`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the peer filter, then the mesh wiring.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the same user skip.
- Out: tab choice.
- Deferred: nothing.

## Assumptions
- The presence user id equals the sign-in subject - impact if wrong: the filter would miss signed-in tabs

## Risks
- A shared account mutes two real people. Likelihood low, impact low. Mitigation: Each person signs in with an own account.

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
| REQ-001 - same-user-tabs | ravintio-orchestrator | Unit test on the peer filter |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:34 AM UTC
