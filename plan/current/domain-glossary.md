---
title: "Domain Glossary - Proximity range"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.7.0"
---
# Domain Glossary - Proximity range

**Feature:** 0000007-proximity-range
**Version:** 0.7.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Voice position | The point a person listens from, as peers see it: the cursor, or `voice.position` while the cursor is null | - | REQ-001, REQ-002, REQ-003 |
| Hearing radius | The distance at which a voice falls silent: 2000 world units | `HEARING_RADIUS` | REQ-002, REQ-003 |
| Fade start | The distance at which the range gain starts to fall: 1500 world units | `FADE_START` | REQ-002 |
| Close radius | The distance beyond which an open link closes: 2400 world units | `CLOSE_RADIUS` | REQ-002, REQ-003 |
| Range gain | The gain after the panner: 1 up to the fade start, then linear to 0 at the hearing radius | - | REQ-002, REQ-003 |
| Link | One peer connection between two people in voice | peer link | REQ-003 |
| In range | A peer whose link `keepLink` allows | - | REQ-002, REQ-003 |
