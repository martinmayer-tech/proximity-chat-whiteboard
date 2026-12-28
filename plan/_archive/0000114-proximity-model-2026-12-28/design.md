# Design - 0000114-proximity-model

## Feature
- Problem: The distance rules and the audio placement sit inside `canvas-web`, with the whiteboard's numbers fixed in them. The new service and other apps can't use them.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighty archived runs)
- Feature ID: 0000114-proximity-model
- Discovery: see `plan/current/discovery.md`
- Version: 0.83.0 (minor)

## Product Layer
- User stories:
  - US-001: As an app developer, I want the distance rules in one package that takes my own numbers. Then the service and every app agree.
  - US-002: As a person on a board, I want voice to sound the same as before.
- Acceptance criteria confirmed: 4.
  - AC-001: the package checks a point and a set of distances from outside, and refuses a bad one.
  - AC-002: the volume, the range, and the audio place follow the distances that the caller gives.
  - AC-003: the whiteboard uses the package, and each of its voice tests passes with no change.
  - AC-004: CI tests the package, holds its coverage and mutation floors, and builds the images with it.
- Constraints: ADR-0010, ADR-0011, and ADR-0100.
- Integrations: none.

## Architecture Layer
- `proximity-model` holds pure functions with no dependency and no state.
- A caller passes its distances. The whiteboard's numbers stay in `canvas-web`.
- Latency target: 1 microsecond per call, as today.
- Availability: not applicable to a library.
- Security: the two parsers guard values from a network or a settings file.
- Cost boundary: no new running part.

## Engineering Layer
- Stack: TypeScript, as in the north star.
- Components: `proximity-model` (new) and `canvas-web`.
- Data ownership: none.
- Configuration: none.
- Deployment: the image of `canvas-web` copies the package.
- API versioning: no route changes.

## Component Paths
- src/proximity-model/
- src/canvas-web/
- src/sync-server/
- .github/
- pnpm-lock.yaml
- docs/
- plan/
- product.yml
- CHANGELOG.md
- README.md

## Scope
- In: the criteria above.
- Out: the service, the SDK, and any change to how voice sounds.
- Deferred: the choice of the nearest voices, which row 87 adds with its caller.

## Assumptions
- Two dimensions are enough for every app - impact if wrong: a third needs a new optional field.

## Risks
- A changed rule makes voice sound different. Likelihood low, impact medium. Mitigation: the voice tests of the whiteboard run unchanged.

## Dependencies
- Upstream: none.
- Downstream: rows 84 to 90 use the package.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - distance-rules | ravintio-orchestrator | Inline: new pure package |
| REQ-002 - whiteboard-on-model | ravintio-orchestrator | Inline: caller change |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 28 Dec 2026 @ 05:50 AM UTC
