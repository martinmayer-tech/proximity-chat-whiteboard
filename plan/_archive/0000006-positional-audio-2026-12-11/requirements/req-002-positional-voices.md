---
title: "Requirement: REQ-002 - Positional voices"
summary: "Each remote voice plays through its own HRTF panner at its cursor, relative to the listener."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-002 - Positional voices

**Feature:** 0000006-positional-audio
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I want each voice to come from its cursor and fade with distance, so that I can tell who is near.

## Functional Requirements
- On the join click, `VoiceMesh` makes one `AudioContext` and resumes it. A master gain feeds the destination.
- Each remote stream feeds a `MediaStreamAudioSourceNode`, then a `PannerNode`. The panner uses HRTF panning and the `inverse` distance model, with `refDistance` 300 and `rolloffFactor` 1.
- The audio element stays attached and muted, so Chromium keeps the stream flowing.
- On each awareness change, `VoiceMesh` moves the listener to the own cursor and each panner to its peer's cursor. Each move uses `setTargetAtTime` with a 50 ms time constant.
- The listener faces ahead, along negative z, with up along positive y.
- Leave and a closed link disconnect the nodes. Leave closes the `AudioContext`.
- Without `AudioContext`, each audio element plays unmuted, as in 0.5.0.
- `window.__voice.spatial()` returns the listener and each peer's panner position. `window.__voice.levels()` returns each ear's level from 2 to 8 kHz in dB, and the total level of both ears.

## Acceptance Criteria
- [ ] AC-1: Direction
  - Given A and B in voice with A's cursor at (400, 300)
  - When B's cursor sits 600 world units to A's right, then 600 to A's left
  - Then A hears B at least 6 dB louder from 2 to 8 kHz in the right ear, then in the left ear
- [ ] AC-2: Distance
  - Given A and B in voice
  - When B's cursor sits 300, then 1200 world units from A's cursor
  - Then A hears B at least 9 dB quieter at 1200, and a zoom on A's page leaves the level within 1 dB
- [ ] AC-3: Several voices
  - Given A, B, and C in voice with B left of A and C right of A
  - When A reads its panners
  - Then each of B and C has its own panner at its own cursor, and both ears carry audio

## Non-Functional Requirements
- A remote cursor move reaches its panner target within 200 ms on localhost.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: peer cursors from awareness, already checked by `readPresence`
- [ ] Allowed character pattern: finite numbers within 1e9
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a peer with no cursor plays at the listener position
- [ ] Logging policy: none
