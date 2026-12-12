---
title: "Story Map - 0000045-startup-settings"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000045-startup-settings

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Start the server | Leave `PORT` or `HOST` blank | US-001 | REQ-001 |
| Start the server | Set the issuer | US-002 | REQ-002 |
| Build the page | Leave a build setting blank | US-003 | REQ-003 |
| Build the page | Point the image at a sync host | US-003 | REQ-003 |
| Build the page | Embed the page in a frame | none | gap: backlog 0000052 |

## Gaps

- Embed the page in a frame: backlog 0000052. The `frame-src` rule leaves out `'self'` today.
