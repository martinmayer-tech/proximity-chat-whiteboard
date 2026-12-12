---
title: "Story Map - 0000024-voice-peer-cap"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000024-voice-peer-cap

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Bound the links | Rank voice peers by distance, then client id | US-002 | REQ-001 |
| Bound the links | Link a pair only when each is in the other's nearest set | US-001 | REQ-001 |
| Bound the links | Keep a small group fully linked | US-002 | REQ-001 |
| Run the capped mesh | Open and close links by the rule | US-001 | REQ-002 |
| Run the capped mesh | Refuse an offer the rule excludes | US-001 | REQ-002 |
| Run the capped mesh | Show which voices the cap leaves out | none | gap: out of scope |

## Gaps

- Show which voices the cap leaves out: the brief puts a marker out of scope.
