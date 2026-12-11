---
title: "Story Map - 0000001-shared-canvas-skeleton"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000001-shared-canvas-skeleton

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Define the board | Create, edit, move, and list notes in a Yjs document | US-001 | REQ-001 |
| Define the board | Reject invalid note input | US-001 | REQ-001 |
| Join a board | Open a board by name | US-002 | REQ-002 |
| Join a board | Share one document with others on the same name | US-002 | REQ-002 |
| Join a board | See a banner while disconnected | US-002 | REQ-002 |
| Move around | Pan by drag | US-003 | REQ-003 |
| Move around | Zoom by wheel around the pointer | US-003 | REQ-003 |
| Work on notes | Add a note by double-click | US-004 | REQ-004 |
| Work on notes | Edit note text | US-004 | REQ-004 |
| Work on notes | Drag a note | US-004 | REQ-004 |
| Work on notes | Delete a note | none | gap: out of scope |
| Run the stack | Start the stack with Compose | US-005 | REQ-005 |
| Run the stack | Run every suite in CI | US-005 | REQ-005 |

## Gaps

- Delete a note: the brief neither states nor implies deletion. It goes to out of scope and the backlog.
