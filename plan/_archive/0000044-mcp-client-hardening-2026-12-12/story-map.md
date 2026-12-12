---
title: "Story Map - 0000044-mcp-client-hardening"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000044-mcp-client-hardening

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Call a tool | Reach a board URL that redirects | US-001 | REQ-001 |
| Call a tool | Get a slow body | US-002 | REQ-002 |
| Call a tool | Get a body of the wrong shape | US-002 | REQ-002 |
| Stop the server | Close stdin during a call | US-003 | REQ-003 |
| Call a tool | Retry a failed call | none | gap: the agent retries |

## Gaps

- Retry a failed call: the agent decides when to retry, so the client never does.
