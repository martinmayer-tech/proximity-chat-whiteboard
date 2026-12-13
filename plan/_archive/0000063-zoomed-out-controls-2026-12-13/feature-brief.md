---
title: "Feature Brief - 0000063-zoomed-out-controls"
summary: "The delete button never covers a small note, so a press on the note drags it."
---
# Feature Brief - Zoomed-out controls

## Business Goal

A zoomed-out press can delete a note by accident, and nothing brings it back.

## Features

- US-001: As a person on a zoomed-out board, I want the delete button beside a small note, so that it never covers the note.
- US-002: As a person zoomed out, I want a press on a selected note to drag it, so that it never deletes the note.

## Target Architecture

### Components

`canvas-web`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A rule that moves the delete button outside a note box smaller than 48 pixels on a side.
- The selection outline style for that case.

### Out of Scope

- Undo.
- A confirm step for delete.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The element at a small note's centre is never the delete button

## Scenario Paths

- Happy path: A person zooms out to 0.1, selects a note, and drags it from its centre. The note moves.
- Failure path: A person presses the delete button beside the small note. The note goes, as before.

## Acceptance Criteria

1. `deleteButtonOutside` is true for a note box under 48 pixels on a side.
2. At zoom 0.1, a press at a selected note's centre drags the note, and the note stays.
