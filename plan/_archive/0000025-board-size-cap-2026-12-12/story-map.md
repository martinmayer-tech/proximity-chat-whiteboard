---
title: "Story Map - 0000025-board-size-cap"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000025-board-size-cap

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Bound a board | Estimate the board size per update | US-001 | REQ-001 |
| Bound a board | Measure the size after an update near the cap | US-001 | REQ-001 |
| Bound a board | Let an update that does not grow a full board through | US-002 | REQ-001 |
| Refuse growth | Close the connection that sends a growing update | US-001 | REQ-002 |
| Refuse growth | Log the refusal once per connection | US-001 | REQ-002 |
| Refuse growth | Tell the person why | none | gap: out of scope |

## Gaps

- Tell the person why: row 14 adds a banner for a refused connection.
