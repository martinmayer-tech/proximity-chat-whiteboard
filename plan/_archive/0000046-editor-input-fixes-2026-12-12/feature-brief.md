---
title: "Feature Brief - 0000046-editor-input-fixes"
summary: "Input method typing finishes words, Delete works after an edit, and a refusal other than unauthorised keeps the person signed in."
---
# Feature Brief - Editor input fixes

## Business Goal

People who type with an input method lose half-built words, because Enter closes the editor. People who delete a note after editing it see nothing happen. A refused board name signs the person out, though their sign-in was fine.

## Features

- US-001: As a signed-in person, I want a refusal that isn't about my sign-in to keep me signed in.
- US-002: As a person who types with an input method, I want Enter to finish my word, not close the editor.
- US-003: As a person who edits a note, I want Delete to work on it after the editor closes.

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

- Sign-out only on the `unauthorised` refusal.
- Editor keys ignored during an input method composition.
- Focus back on the canvas when a focused editor closes.

### Out of Scope

- Other editor keys and shortcuts.
- The refusal sentences (ADR-0020).

### Deferred

Nothing deferred.

## Non-Functional Requirements

- No change to the commit path of the editor (ADR-0026).

## Scenario Paths

- Happy path: a person edits a note, presses Enter, then Delete, and the note goes.
- Failure path: the server refuses the board name. The banner shows the refusal, and the person stays signed in.

## Acceptance Criteria

1. Only the `unauthorised` refusal signs the person out.
2. Enter or Escape during an input method composition leaves the editor open.
3. After an edit closes by Enter or Escape, Delete removes the selected note.
