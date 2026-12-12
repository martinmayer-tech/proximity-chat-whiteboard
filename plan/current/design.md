# Design - 0000036-voice-link-recovery

## Feature
- Problem: voice keeps a cancelled microphone, never rebuilds a failed link, loses signals with 8 links, and stays dark after a return from the cache.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-three archived runs)
- Feature ID: 0000036-voice-link-recovery
- Discovery: see `plan/current/discovery.md`
- Version: 0.24.0 (`canvas-web` 0.16.0)

## Product Layer
- User stories: US-001 to US-004 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 5 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0009 caps each connection at 60 signals a second. ADR-0015 caps each page at 8 links.
- Integrations: none.

## Architecture Layer
- Join: each join takes an attempt number, and a leave ends the attempt. A join whose attempt ended stops its new tracks and returns.
- Rebuild: a link whose state turns `failed` closes, and the mesh syncs again. The offerer opens a fresh link with a new offer (ADR-0032).
- Answerer: an offer on a link that already holds a remote description replaces that link. A fresh offer always means the peer rebuilt.
- Offer failures: `sendOffer` catches each step. If its link is still current, the link closes so a later sync rebuilds it.
- Pacing: a token bucket sends up to 10 signals at once and refills 40 a second. Any 1000 ms window then holds at most 50 (ADR-0032). The queue keeps order, and a leave clears it.
- Return from the cache: on a `pageshow` with `persisted`, a null local state becomes `{ cursor: null, voice: null }`. A mesh in voice then closes its links, publishes its voice state, and syncs.
- Latency, availability, and scalability targets: a burst of 96 signals drains in about 2.2 seconds.
- Security: data class internal. A cancelled join no longer keeps the microphone on.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `canvas-web` `voice.ts`, a new `signal-pacer.ts`, a new `presence-return.ts`, and `sync.ts`.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the join attempt, then the rebuild and offer catch, then the pacer, then the return from the cache.
- Deployment: unchanged.
- API versioning: no public API change. `VoiceMesh` takes an optional page event target for tests.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the join attempt, link rebuilds, offer catches, signal pacing, and the return from the cache.
- Out: the same user in two tabs (backlog 0000054) and the relay cap.
- Deferred: nothing.

## Assumptions
- Both ends of a failed link see `failed` - impact if wrong: the answerer keeps a dead link until a new offer replaces it (REQ-002).
- No other path renegotiates a link - impact if wrong: a real renegotiation would rebuild the link. The mesh never renegotiates, since mute only toggles the track.

## Risks
- A link that fails at once could rebuild in a fast loop. Likelihood low, impact low. Mitigation: ICE takes seconds to fail, and each rebuild waits for the next awareness change.
- Pacing delays set-up on a busy board. Likelihood medium, impact low. Mitigation: the bucket sends 10 at once, so one new link connects with no wait.

## Dependencies
- Upstream: none.
- Downstream: `sync-server` relays the same signals at a lower peak rate.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - cancelled-join | ravintio-orchestrator | A mesh with a held microphone promise |
| REQ-002 - link-rebuild | ravintio-orchestrator | A mesh with fake peer connections |
| REQ-003 - signal-pacing | ravintio-orchestrator | A pure pacer with a fake clock, and the mesh around it |
| REQ-004 - cache-return | ravintio-orchestrator | Real awareness and page events |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 10:25 AM UTC
