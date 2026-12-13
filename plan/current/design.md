# Design - 0000064-voice-rebuild-gain

## Feature
- Problem: a rebuilt link stays silent until an awareness change, and a closed link's queued signals still go out.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-six archived runs)
- Feature ID: 0000064-voice-rebuild-gain
- Discovery: see `plan/current/discovery.md`
- Version: 0.37.0 (`canvas-web` 0.22.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0032 rebuilds failed links and paces signals. ADR-0011 sets the range gain.
- Integrations: none.

## Architecture Layer
- Placement: `onSignal` runs `placeVoices` after it opens a link, so the link has a distance (ADR-0046).
- Pacer: each queued signal carries its peer, and `drop(peer)` removes that peer's signals.
- Close: `closeLink` drops the peer's queued signals.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/voice.ts`, `src/canvas-web/src/signal-pacer.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the placement, then the pacer drop.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the placement and the pacer drop.
- Out: ICE restarts and the pacing rate.
- Deferred: nothing.

## Assumptions
- The peer's presence is in awareness when its offer arrives - impact if wrong: the gain would stay 0 until it arrives. The offerer sends only to peers it sees

## Risks
- A drop removes a signal the new link needs. Likelihood low, impact low. Mitigation: the new link queues its own signals after the drop.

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
| REQ-001 - rebuild-gain | ravintio-orchestrator | The voice fakes with a captured audio element |
| REQ-002 - pacer-drop | ravintio-orchestrator | Fake timers and the voice fakes |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 01:04 PM UTC
