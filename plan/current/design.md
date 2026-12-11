# Design - 0000006-positional-audio

## Feature
- Problem: every voice plays at one volume from the centre, so a person can't tell who speaks from where.
- Adoption mode: standard-iterative (signal: `src/` holds three components and five archived runs)
- Feature ID: 0000006-positional-audio
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)
- Version: 0.6.0 (new capability, minor bump)

## Product Layer
- User stories:
  - US-001: As a person, I want one board-to-audio mapping at every zoom, so that what I hear matches what I see.
  - US-002: As a person, I want each voice to come from its cursor and fade with distance, so that I can tell who is near.
  - US-003: As a maintainer, I want each e2e test to close its browser contexts, so that a full run stays under the WebGL limit.
- Acceptance criteria confirmed: 5 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0009 sets one peer connection per voice peer. Cursor positions arrive in world units through awareness, at most 20 times per second.
- Integrations: the browser Web Audio API.

## Architecture Layer
- Latency target: a remote cursor move reaches its panner within 200 ms on localhost.
- Direction target: a voice 600 world units to one side plays at least 6 dB louder in that ear, from 2 to 8 kHz. HRTF changes the level of lower tones between ears very little.
- Distance target: a voice at 1200 world units plays at least 9 dB quieter than at 300.
- Availability target: deferred. A local stack has no SLO.
- Audio graph: one `AudioContext` per page, made on the join click. Each remote stream feeds a `MediaStreamAudioSourceNode`, then an HRTF `PannerNode`, then a master gain, then the destination. The audio element stays, muted, so Chromium keeps the remote stream flowing.
- Listener: the person's own cursor in world units. After a pointer leave it keeps the last position. Before any own cursor it stands at the world point under the view centre.
- Mapping: world x maps to audio x. World y maps to audio z, so a cursor higher on the board sounds ahead. Audio y stays 0. Camera zoom and pan change nothing.
- Distance model: Web Audio `inverse` with `refDistance` 300 world units and `rolloffFactor` 1. A peer with no cursor plays at the listener position.
- Smoothing: each position change uses `setTargetAtTime` with a 50 ms time constant.
- Fallback: without `AudioContext`, each audio element plays unmuted, as in 0.5.0.
- Test hook: `window.__voice.spatial()` returns each peer's panner position and the listener position. `window.__voice.levels()` returns each ear's level from 2 to 8 kHz, and the level of both ears across all frequencies, in dB.
- Security: no server change. `board-model` already bounds each cursor coordinate to 1e9, so a panner never gets a non-finite value. Data class: internal.
- Observability: none new. The browser logs nothing about positions.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. Browser Web Audio only. No new dependencies.
- Components:
  - `canvas-web`: a new `spatial.ts` with the pure mapping. `VoiceMesh` builds the audio graph and moves the panners on each awareness change. Each e2e spec closes the contexts it opens.
- Data ownership: `canvas-web` owns its audio graph in memory. Presence stays with `sync-server`.
- Configuration: none new.
- Dependency order: the mapping, then the audio graph, then the e2e cleanup across all specs.
- Deployment: unchanged.
- API versioning: unchanged. No message changes.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the spatial mapping, one HRTF panner per remote voice, the listener at the own cursor, the test hook, and e2e context cleanup.
- Out: the hearing radius and distant connections (row 7), volume controls, speaking indicators, and reverb. A WebGL start message goes to backlog 0000020.
- Deferred: nothing.

## Assumptions
- Headless Chromium runs HRTF panning on a fake microphone stream - impact if wrong: the e2e tests fall back to the equal-power model.
- A level probe can tell left from right on the fake microphone beep - impact if wrong: the test sends a page-made tone instead.

## Risks
- Chromium plays no remote stream through Web Audio without a media element. Likelihood high, impact high. Mitigation: keep the muted audio element.
- Fast cursor updates make zipper noise. Likelihood medium, impact low. Mitigation: `setTargetAtTime` ramps.
- The AudioContext starts suspended. Likelihood medium, impact medium. Mitigation: make and resume it on the join click.
- A full e2e run passes the WebGL context limit again. Likelihood medium, impact medium. Mitigation: an auto fixture in `e2e/boards.ts` closes each test's contexts.

## Dependencies
- Upstream: 0000005-voice-chat-mesh provides the peer connections and remote streams.
- Downstream: 0000007-proximity-range adds the hearing radius on top of the distance model.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - spatial-mapping | ravintio-implement | Pure functions with unit tests |
| REQ-002 - positional-voices | ravintio-implement | Browser Web Audio with a Playwright stereo probe |
| REQ-003 - e2e-context-cleanup | ravintio-implement | Test fixtures across every e2e spec |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 04:09 AM UTC
