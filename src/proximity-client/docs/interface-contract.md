---
title: "Proximity client interface contract"
summary: "The exported names of proximity-client, and where each one is explained."
---
# Interface contract

The package exports these names from `src/index.ts`. `getting-started.md` shows each one in use.

- `joinSpace(options)` resolves to a chat object, or rejects with a `ChatError`.
- `ChatError` has a `code`. `getting-started.md` lists the codes.
- The chat object has `me`, `people`, `messages`, and `voice` to read.
- Its calls are `move`, `joinVoice`, `unmute`, `mute`, `leaveVoice`, `send`, `on`, and `leave`.
- `distanceBetween`, `inRange`, and `rangeGain` come from `proximity-model`.

The SDK speaks the socket protocol in `src/proximity-server/docs/live-protocol.md`.
