---
title: "Story Map - 0000029-bundle-split"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000029-bundle-split

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Open a board | Fetch the library chunks | US-001 | REQ-001, REQ-003 |
| Open a board | Fetch a renderer on demand | US-001 | REQ-002 |
| Open a board | Draw and sync a note | US-001 | REQ-003 |
| Open a board | Skip the sign-in library when sign-in is off | none | gap: out of scope |
| Keep the bundle small | Fail the build test on a large chunk | US-002 | REQ-001 |

## Gaps

- Skip the sign-in library when sign-in is off: ADR-0021 leaves `auth.ts` as it is.
