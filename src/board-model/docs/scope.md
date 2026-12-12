---
title: "Board model scope"
summary: "The work board-model covers, and the work it defers or excludes."
---
# Scope

## In scope

- Define the `notes` root and the note shape.
- Validate note input and reject invalid values.
- List notes and skip malformed entries.
- Delete a note (0000027 REQ-001).
- Define the presence schema, the cursor and voice checks, and the user colour rule.
- Define the optional voice position and its bound (0000007 REQ-001).
- Define the voice signal schema and its size cap.

## Out of scope

- Sign-in.
- Sending or storing presence and signals.
- Audio capture and peer connections.
- Storing or transmitting documents.
- Rendering.

## Deferred

- Nothing.
