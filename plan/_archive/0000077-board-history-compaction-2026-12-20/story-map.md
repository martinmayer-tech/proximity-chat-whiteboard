---
title: "Story Map - 0000077-board-history-compaction"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000077-board-history-compaction

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Edit a busy board | The server resets history past the ratio | US-001 | REQ-001 |
| Edit a busy board | Clients converge after the reset | US-001 | REQ-001 |
| Return after offline edits | The server refuses old history | US-002 | REQ-002 |
| Return after offline edits | The client reapplies its notes and sees a count | US-002 | REQ-002 |
| Restore a board | The server archives the old state on each reset | US-003 | REQ-003 |
| Restore a board | An operator restores an archived state | - | gap: out of scope |

## Gaps

- A restore tool for archived states: out of scope. An operator can copy the archived row by SQL.
