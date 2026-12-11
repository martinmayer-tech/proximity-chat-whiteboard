---
title: "Scope - Positional audio"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.6.0"
---
# Scope - Positional audio

**Feature:** 0000006-positional-audio
**Version:** 0.6.0

## In Scope

- A pure mapping in `canvas-web` from cursors to audio positions, with a distance gain and a listener fallback.
- One `AudioContext` per page and one HRTF `PannerNode` per remote voice.
- The listener at the person's own cursor, with smooth position changes.
- The `window.__voice.spatial()` and `window.__voice.levels()` test hooks.
- An e2e helper that closes each test's browser contexts, used by every spec.

## Out of Scope

- Volume controls per voice. The story map found them as a gap.
- The hearing radius and closing distant connections. Roadmap row 7 covers them.
- Speaking indicators and room reverb.
- A page message when WebGL can't start. Backlog entry 0000020 records it.

## Deferred

- Availability target. The local stack has no SLO until a deployed target exists.
