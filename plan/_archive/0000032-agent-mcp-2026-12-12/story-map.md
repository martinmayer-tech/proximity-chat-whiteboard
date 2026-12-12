---
title: "Story Map - 0000032-agent-mcp"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000032-agent-mcp

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Start the server | Read settings | US-003 | REQ-001, REQ-003 |
| Start the server | Connect over stdio | US-001 | REQ-003 |
| Work on notes | List notes | US-001 | REQ-002 |
| Work on notes | Add, change, and delete a note | US-001 | REQ-001, REQ-002 |
| Work on notes | Follow live changes | none | gap: out of scope |
| Stay in bounds | Return API refusals as tool errors | US-002 | REQ-001, REQ-002 |
| Stay in bounds | Keep the token out of output | US-003 | REQ-001, REQ-003 |

## Gaps

- Follow live changes: out of scope for this row. A client calls `list_notes` again.
