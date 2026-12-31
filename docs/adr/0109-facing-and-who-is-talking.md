---
title: "ADR 0109: Facing and who is talking"
summary: "The SDK tells who talks and how loudly, and people can turn. A voice gets quieter behind its speaker."
status: "accepted"
component: "proximity-client"
version: "0.90.0"
---
# ADR-0109 - Facing and who is talking

**Feature:** 0000129-who-is-talking
**Decided by:** human and agent. The human asked for the signal, and for both effects of turning. The agent chose the design below.
**Date:** 2026-12-31T04:20:46Z

## Context

Event Storming wants an icon for each person on its board. The icon glows while the person talks, and the person can turn it. The SDK told a page whose voices play, but not who talks. Every listener faced up the page, and every voice sounded the same from all sides.

## Decision

- **Who talks** comes from LiveKit. The SDK lists only this person and the voices that play, so a page learns nothing about people out of range.
- LiveKit sends changes only for the voices that a page receives. So the SDK forgets a person whose voice stops playing, and everyone when the connection drops.
- **How loud** a person is comes from the page, which measures the sound. LiveKit's own levels have eight steps and arrive a few times a second.
- **Facing** is an optional angle in the `move` frame. A move sets the whole place, so a move without a facing ends an earlier one.
- The listener's facing turns the ears of the HRTF scene. It works inside the page, so it needs no newer service.
- The volume of a voice falls smoothly from 1 in front of the speaker to 0.7 behind, about 3 dB. The human found 0.4 too extreme. A person with no facing sounds the same all around.
- Facing never changes who hears whom.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Levels from LiveKit | No measuring in the page | Eight steps, and quiet speech reads as nothing | Too coarse for a drawing that follows the voice |
| The cone of the browser's `PannerNode` | Built in | The browser then works out the volume, so a unit test can't check it | One plain function gives the same result in every browser |
| Silence behind a speaker | A stronger effect | People drop out of a talk without knowing why | Turning must not cut anyone off |

## Consequences

**Positive:** a page can draw who talks, and turning works as people expect.

**Negative:** each voice gets one more audio node.

**Risks:** direction needs stereo headphones, and a page can't detect a mono headset.
