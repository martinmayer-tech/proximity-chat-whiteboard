---
title: "Story Map - 0000023-board-view-unit-tests"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000023-board-view-unit-tests

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Test the pointer logic | Find the note under a point | US-001 | REQ-001 |
| Test the pointer logic | Start a drag on a note or the board | US-001 | REQ-001 |
| Test the pointer logic | Move a note or pan the camera | US-001 | REQ-001 |
| Test the layout logic | Turn a wheel event into zoom steps | US-001 | REQ-002 |
| Test the layout logic | Lay out the dot grid | US-001 | REQ-002 |
| Test the layout logic | Place the note editor | US-001 | REQ-002 |
| Redraw less | Find the notes that changed | US-002 | REQ-003 |
| Redraw less | Redraw only those notes | US-002 | REQ-003 |
| Test the rendering | Check PixiJS output in a unit test | none | gap: out of scope |

## Gaps

- Check PixiJS output in a unit test: it needs WebGL. The end-to-end suite covers rendering.
