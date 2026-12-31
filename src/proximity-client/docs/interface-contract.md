---
title: "Proximity client interface contract"
summary: "The exported names of proximity-client, and where each one is explained."
---
# Interface contract

The package exports these names from `src/index.ts`. `getting-started.md` shows each one in use.

- `joinSpace(options)` resolves to a chat object, or rejects with a `ChatError`.
- `ChatError` has a `code`. `getting-started.md` lists the codes.
- The chat object has `me`, `people`, `messages`, `voice`, `hearing`, and `speaking` to read.
- Its calls are `move`, `face`, `joinVoice`, `unmute`, `mute`, `leaveVoice`, `send`, `level`, `on`, and `leave`.
- `CONTRACT_VERSION` is the version of this SDK, and of the contract that it speaks (ADR-0111).
- `distanceBetween`, `inRange`, and `rangeGain` come from `proximity-model`.

`contract/sdk.json` records each name with its types. After a change to them, run `pnpm --filter proximity-client run sdk-surface`, and choose the new version with `contract/README.md`.

## Package file

`pnpm --filter proximity-client run package` writes `dist/proximity-client-{version}.tgz`, with the version of `product.yml` (ADR-0106). It exports the same names, as ES modules with types. `proximity-model` is inside, and `livekit-client` is its only dependency. The field `proximityContract` in its `package.json` holds the same version. `add-to-your-app.md` shows how an app installs it.

Packages of this workspace import the source instead.

## Protocol

The SDK speaks the socket protocol in `src/proximity-server/docs/live-protocol.md`.
