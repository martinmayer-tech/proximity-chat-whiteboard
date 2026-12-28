---
title: "Proximity model purpose"
summary: "What proximity-model does, and what it does not own."
---
# Purpose

`proximity-model` holds the distance rules of proximity chat (ADR-0100, ADR-0101). An app passes its own distances in its own units. The rules say whether a voice is in range, how loud it is, and where it sits in the audio scene.

It owns no data and has no dependency.

## Not responsible for

- The distances of an app. Each app sets its own.
- Audio playback.
- Sending or storing positions.
