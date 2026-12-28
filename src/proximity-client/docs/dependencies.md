---
title: "Proximity client dependencies"
summary: "The libraries that proximity-client needs."
---
# Dependencies

## Runtime

- `proximity-model` for the distance rules and the frame types.
- `livekit-client` 2.26.3 carries the audio. The page loads it only when a person joins voice.

## Services

- `proximity-server` and, for voice, LiveKit 1.14.1.

## Development

- `vite` and `@playwright/test` run the sample page and its browser tests.
- `jose` signs test tokens.
