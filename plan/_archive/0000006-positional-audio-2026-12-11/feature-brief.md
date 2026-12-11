---
title: "Feature Brief - Positional audio"
summary: "Each voice plays from the direction and at the distance of its speaker's cursor."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Positional audio

**Feature ID:** 0000006-positional-audio

## Business Goal

People in voice now hear every voice at the same volume from the centre. The north star asks for each voice to come from its cursor's direction. Its volume should match its distance from the listener's cursor. This feature routes each remote voice through Web Audio and places it on the board. A person can then pick out several voices at once and tell who is near.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Spatial mapping | As a person, I want board positions to map to audio positions the same way at every zoom, so that what I hear matches what I see | must-have | 1 |
| Positional voices | As a person, I want each voice to come from its cursor's direction and fade with distance, so that I can pick out several voices and tell who is near | must-have | 1 |
| Stable e2e suite | As a maintainer, I want each e2e test to close its browser contexts, so that a full run stays under the browser's WebGL context limit | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| `canvas-web` | microfrontend | existing | Maps cursors to audio positions and plays each remote voice through its own panner |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Audio graph and panner positions, in memory | `canvas-web` | nobody |
| Cursor positions in awareness | `sync-server` | read by `canvas-web`, unchanged |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| `canvas-web` | browser | Web Audio API | `AudioContext`, `PannerNode` with HRTF |
| `canvas-web` | `sync-server` | awareness, unchanged | Presence schema in `board-model` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | browser |
| Framework | React 19 |
| Frontend | React 19, browser Web Audio |
| Database | unchanged |
| ORM | none |
| Testing | Vitest, Playwright with a fake microphone and a stereo level probe |
| IaC | none |
| Cloud | none |
| Compute | Docker Compose, unchanged |
| CI | GitHub Actions |
| Build target | docker |

## Scope Boundaries

### In Scope
- A pure mapping from listener and speaker cursors to an audio position and a distance gain.
- One `AudioContext` per page and one HRTF `PannerNode` per remote voice, with smooth position changes.
- The listener at the person's own cursor, with fallbacks for no cursor.
- A test hook that reports panner positions and the left and right output levels.
- Each e2e test closes the browser contexts it opens.

### Out of Scope
- The hearing radius and closing distant connections. Roadmap row 7 covers them.
- Volume controls, speaking indicators, and room reverb.
- A page message when the board can't start WebGL. Backlog entry 0000020 records it.

### Deferred
- Nothing deferred.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | A remote cursor move reaches its panner within 200 ms on localhost | Playwright test |
| Direction | A voice 600 world units to one side plays at least 6 dB louder in that ear, from 2 to 8 kHz | Playwright stereo level probe |
| Distance | A voice at 1200 world units plays at least 9 dB quieter than at 300 | Playwright stereo level probe |

## Scenario Paths

**Happy path:**

> Two people in voice hear each other from the side and at the distance of their cursors.

**First-run path:**

> A person who joins before moving the pointer listens from the view centre. A peer with no cursor yet plays at the listener's position.

**Error / sad path:**

> A browser without Web Audio plays each voice through its plain audio element, as before.

**Cross-session continuity:**

> A peer that leaves voice disconnects its panner. A rejoin builds a new audio graph.

## Acceptance Criteria

- [ ] A voice to the listener's right plays louder in the right ear, and one to the left louder in the left ear.
- [ ] A voice farther away plays quieter, and zoom does not change it.
- [ ] Each remote voice has its own panner at its own cursor.
- [ ] The listener follows the person's own cursor.
- [ ] A full e2e run opens at most 16 live browser contexts per worker.
