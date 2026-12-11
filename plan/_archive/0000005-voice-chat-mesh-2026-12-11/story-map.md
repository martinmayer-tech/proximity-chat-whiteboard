---
title: "Story Map - 0000005-voice-chat-mesh"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000005-voice-chat-mesh

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| See voice state | Mark a person as in voice | US-001 | REQ-001 |
| See voice state | Mark a person as muted | US-001 | REQ-001 |
| Guard signals | Route a signal to one voice peer | US-002 | REQ-002 |
| Guard signals | Drop bad, unsolicited, or oversized signals | US-002 | REQ-002 |
| Guard signals | Cap message rates per connection | US-002 | REQ-002 |
| Talk | Join voice and grant the microphone | US-003 | REQ-003 |
| Talk | Connect to each voice peer and play their audio | US-003 | REQ-003 |
| Talk | Mute and unmute | US-003 | REQ-003 |
| Talk | Leave voice | US-003 | REQ-003 |
| Talk | Show a blocked microphone | US-003 | REQ-003 |
| Talk | See who is speaking | none | gap: out of scope |
| Talk | Pick an input device | none | gap: out of scope |

## Gaps

- See who is speaking: the brief does not state it. Speaking indicators go to out of scope.
- Pick an input device: the brief does not state it. The browser default microphone serves.
