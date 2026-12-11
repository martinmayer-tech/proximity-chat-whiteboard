---
title: "ADR 0010: Positional audio with one HRTF panner per voice"
summary: "Each remote voice plays through a Web Audio HRTF panner at its cursor, relative to the listener's own cursor."
status: "accepted"
component: "canvas-web"
version: "0.6.0"
---
# ADR-0010 - Positional audio with one HRTF panner per voice

**Feature:** 0000006-positional-audio
**Decided by:** agent
**Date:** 2026-12-11T04:10:51Z

## Context

The north star asks that each voice come from the direction of its cursor, at a volume that matches its distance. ADR-0009 delivers each remote voice as its own WebRTC stream. Cursors arrive in world units through awareness, at most 20 times per second.

## Decision

- `canvas-web` makes one `AudioContext` per page on the join click.
- Each remote stream feeds its own `PannerNode` with HRTF panning. The panner uses the `inverse` distance model, `refDistance` 300 world units, and `rolloffFactor` 1.
- The listener stands at the person's own cursor. After a pointer leave it keeps the last position. Before any cursor it stands at the view centre.
- World x maps to audio x and world y to audio z. Zoom and pan change nothing, because positions stay in world units.
- Each position change ramps with `setTargetAtTime` over a 50 ms time constant.
- Each remote audio element stays attached and muted. Chromium plays a remote stream through Web Audio only while a media element holds it.
- The join click makes one HRTF panner at once, so the browser loads its HRTF data before the first voice arrives.
- A panner moves only when its target changes. Each move holds the current value, then glides to the target.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Equal-power stereo panning | Cheaper | Left and right only, no front or back | HRTF separates several voices better, as the north star asks |
| Stereo pan and gain set by hand | Full control of the curve | Rebuilds what `PannerNode` does | The built-in node already holds the distance models |
| Listener at the view centre | Works with no cursor | Voices shift as a person scrolls | The north star places voices relative to the listener's cursor |
| Positions in screen pixels | Matches the view | Zoom would change what a person hears | Distance on the board should not depend on zoom |

## Affected Components

| Component | Impact |
|-----------|--------|
| canvas-web | Builds the audio graph and moves each panner |

## Consequences

**Positive:**
- A person can tell where each voice is and pick out several at once.
- No server change and no new dependency.

**Negative:**
- Each voice costs one HRTF convolution in the browser.

**Risks:**
- A browser without Web Audio falls back to flat playback.
