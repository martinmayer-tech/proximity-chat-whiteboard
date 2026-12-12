---
title: "Story Map - 0000031-agent-api"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000031-agent-api

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Work on notes | List notes | US-001 | REQ-002 |
| Work on notes | Add, change, and delete a note | US-001, US-003 | REQ-001, REQ-002 |
| Work on notes | Resize or colour a note | none | gap: out of scope |
| Follow a board | Get the notes on open | US-002 | REQ-003 |
| Follow a board | Get each change | US-002 | REQ-003 |
| Stay in bounds | Refuse out-of-scope and read-only edits | US-003 | REQ-002, REQ-003 |
| Stay in bounds | Hold the size and rate caps | US-003 | REQ-001, REQ-002 |

## Gaps

- Resize or colour a note: out of scope for this row.
