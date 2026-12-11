---
title: "Domain Glossary - Positional audio"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.6.0"
---
# Domain Glossary - Positional audio

**Feature:** 0000006-positional-audio
**Version:** 0.6.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Listener | The point a person hears from: their own cursor in world units | - | REQ-001, REQ-002 |
| Audio position | A voice's place in the audio scene. World x maps to audio x, and world y to audio z | panner position | REQ-001, REQ-002 |
| Panner | The Web Audio node that places one remote voice | `PannerNode` | REQ-002 |
| Reference distance | The distance in world units below which a voice plays at full gain: 300 | `refDistance` | REQ-001, REQ-002 |
| Distance gain | The gain the inverse model gives at a distance: 300 / max(distance, 300) | - | REQ-001 |
| View centre | The world point under the centre of the person's view | - | REQ-001 |
| Level probe | A test analyser that reads each ear's level from 2 to 8 kHz, and the total level, in dB | `__voice.levels()` | REQ-002 |
