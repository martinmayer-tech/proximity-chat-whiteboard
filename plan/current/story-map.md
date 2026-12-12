---
title: "Story Map - 0000027-note-deletion"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000027-note-deletion

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Pick a note | Press a note to select it | US-002 | REQ-002 |
| Pick a note | See the outline on the selected note | US-002 | REQ-003 |
| Pick a note | Clear the selection | US-002 | REQ-002, REQ-003 |
| Remove a note | Delete by key | US-001 | REQ-002, REQ-003 |
| Remove a note | Delete by button | US-001 | REQ-003 |
| Remove a note | See the deletion on every page | US-001 | REQ-001, REQ-003 |
| Remove a note | Undo a deletion | none | gap: out of scope |

## Gaps

- Undo a deletion: no undo exists for any edit yet.
