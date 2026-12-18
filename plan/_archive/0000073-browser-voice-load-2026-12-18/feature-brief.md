---
title: "Feature Brief - 0000073-browser-voice-load"
summary: "8 real Chromium pages hold voice at once within the link cap."
---
# Feature Brief - Browser voice load

## Business Goal

Real browsers in voice have run 4 at a time at most. Nothing shows that a full voice group holds in real pages.

## Features

- US-001: As a person in a busy voice group, I want every nearby voice to stay connected, so that the group can talk.

## Target Architecture

### Components

`canvas-web` end-to-end tests only.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- One Playwright spec with 8 pages in one board's voice.
- A full mesh under the default cap, and a capped mesh with a cap of 4.

### Out of Scope

- Firefox and WebKit at this size.
- Voice through the relay at this size.

### Deferred

Nothing deferred.

## Acceptance Criteria

- AC-001: 8 pages in range each hold 7 connected links that receive audio, and keep them for 20 seconds.
- AC-002: With a cap of 4, each page holds 1 to 4 links, each at both ends, connected and receiving audio.
