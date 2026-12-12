---
title: "Story Map - 0000028-failure-messages"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000028-failure-messages

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Learn of a refusal | Record the refusal reason | US-001 | REQ-001 |
| Learn of a refusal | Pick the banner sentence | US-001 | REQ-001 |
| Learn of a refusal | Show the banner on the board | US-001 | REQ-002 |
| Learn of a refusal | Retry from the banner | none | gap: out of scope |
| Learn of a draw failure | Limit the board start time | US-002 | REQ-001, REQ-003 |
| Learn of a draw failure | Show the start message | US-002 | REQ-003 |
| Learn of a draw failure | Show the stop message on context loss | US-002 | REQ-003 |
| Learn of a draw failure | Draw without WebGL | US-002 | REQ-003 |

## Gaps

- Retry from the banner: a reload retries.
