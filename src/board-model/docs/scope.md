---
title: "Board model scope"
summary: "The work board-model covers now, and the work it defers or excludes."
---
# Scope

## In scope

- Define the `notes` root and the note shape.
- Validate note input and reject invalid values.
- List notes and skip malformed entries.

## Out of scope

- Sign-in, cursors, voice, and note deletion.
- Storing or transmitting documents.
- Rendering.

## Deferred

- Durable storage in 0000002-board-persistence.
