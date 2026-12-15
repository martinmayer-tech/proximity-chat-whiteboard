# Design - 0000053-presence-colour-check

## Feature
- Problem: a presence state can carry any colour string.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty archived runs)
- Feature ID: 0000053-presence-colour-check
- Discovery: see `plan/current/discovery.md`
- Version: 0.41.0 (`board-model` 0.12.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0008 stamps each presence with `colourForUser`. ADR-0031 drops malformed states quietly.
- Integrations: none.

## Architecture Layer
- Check: `readPresence` returns `undefined` when the colour is not in `USER_COLOURS` (ADR-0051).
- Stamped states always carry a listed colour, so they still read.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Closes free-form colour text in presence. No network or storage change.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/board-model/src/presence.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the colour check only.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/board-model/
- docs/
- plan/
- product.yml

## Scope
- In: the presence colour check.
- Out: note colours.
- Deferred: nothing.

## Assumptions
- Every stamped colour comes from `colourForUser` - impact if wrong: a stamped state would drop. The stamping test covers it

## Risks
- A future colour list edit drops older clients' states. Likelihood low, impact low. Mitigation: `sync-server` stamps each state, so peers read the server's colour.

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
| REQ-001 - listed-colour | ravintio-orchestrator | A pure reader |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:48 AM UTC
