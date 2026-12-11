---
title: "Story Map - 0000007-proximity-range"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000007-proximity-range

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Share where I listen | Publish a position while the pointer is off the board | US-001 | REQ-001 |
| Share where I listen | Refuse a malformed or unbounded position | US-001 | REQ-001 |
| Apply the range | Work out a peer's position from its presence | US-002 | REQ-002 |
| Apply the range | Fade a voice to silence at the radius | US-002 | REQ-002 |
| Apply the range | Decide whether a link opens, stays, or closes | US-002 | REQ-002 |
| Talk in groups | Hear nothing from a distant group, with no link | US-003 | REQ-003 |
| Talk in groups | Walk over and join a group | US-003 | REQ-003 |
| Talk in groups | Walk away and drop the links | US-003 | REQ-003 |
| Talk in groups | See the hearing radius on the board | none | gap: out of scope |
| Talk in groups | Limit links in a crowd | none | gap: out of scope |

## Gaps

- See the hearing radius on the board: the brief does not state it. A range ring goes to out of scope.
- Limit links in a crowd: the brief puts it out of scope. Backlog 0000021 records it.
