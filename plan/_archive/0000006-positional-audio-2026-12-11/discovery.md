---
title: "Discovery - 0000006-positional-audio"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000006-positional-audio

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ holds three components and plan/_archive/ holds 0000001 to 0000005` |
| Git pre-flight | `branch claude/determined-cray-gsbaps reset to origin/main at 53a38e8 after PR 5 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.5.0`
- Prior features (`plan/_archive/`): 0000001 to 0000005, all 11 DEC 2026.
- Constraining ADRs: ADR-0008 (presence on awareness, stamped by `sync-server`), ADR-0009 (full WebRTC mesh, signals relayed by `sync-server`).
- North-star goal: each voice comes from the direction and at the volume that match where the speaker's cursor sits relative to the listener's cursor. Positional audio lets a person pick out several voices at once.
- `canvas-web` `VoiceMesh` plays each remote stream in its own audio element. It reads every peer's awareness state, which holds the cursor in world units.
- Each page writes its own cursor to its local awareness state. A pointer leave sets it to `null`.
- The browser Web Audio API offers `PannerNode` with an HRTF panning model and distance models. The north-star stack needs no new library for it.
- Chromium plays no remote WebRTC stream through Web Audio unless a media element also holds the stream. A muted element meets the need.
- Headless Chromium runs Web Audio. An `AnalyserNode` after a `ChannelSplitterNode` can measure the left and right output levels in a test.
- Vitest runs `canvas-web` unit tests without Web Audio, so pure functions carry the unit tests.
- Backlog: 0000011 to 0000016 and 0000019 open. None touches audio.
- Repo instructions: none.
