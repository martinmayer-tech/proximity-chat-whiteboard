---
title: "Story Map - 0000035-api-edge-fixes"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000035-api-edge-fixes

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Call the API | Send a wrong path | US-001 | REQ-001 |
| Call the API | Send headers in another case | US-001 | REQ-002 |
| Work in memory mode | Edit a board no one holds | US-002 | REQ-003 |
| Work in memory mode | Rejoin a board after everyone left | US-002 | REQ-003 |
| Start `agent-mcp` | Give an unusable URL | US-003 | REQ-004 |
| Call the API | Get JSON at `/` | none | gap: out of scope |

## Gaps

- Get JSON at `/`: out of scope. Hocuspocus answers outside `/api/`.
