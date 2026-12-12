---
title: "Feature Brief - 0000034-note-text-integrity"
summary: "Note text survives emoji edits and concurrent edits."
---
# Feature Brief - Note text integrity

## Business Goal

The north star promises one live board that people edit together. Two bugs break that promise. An emoji edit can turn into replacement characters for everyone. Closing the note editor can erase another person's edit.

## Features

- US-001: As a person, I want emoji in my notes to stay intact after any edit.
- US-002: As a person, I want my note edits to merge with other people's edits, so that no one loses work.

## Target Architecture

### Components

`board-model` keeps surrogate pairs whole and gains a text edit that merges with concurrent changes. `canvas-web` uses it in the note editor.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- Surrogate-safe text diffs and cuts in `board-model`.
- An editor commit that writes only the person's own change.

### Out of Scope

- Live updates inside an open editor.
- Editor text on a board switch (backlog 0000038).

### Deferred

Nothing deferred.

## Non-Functional Requirements

- None new.

## Scenario Paths

- Happy path: a person changes 😀 to 😁. Everyone sees 😁.
- Failure path: a person opens the editor, another person edits the note, and the first closes it unchanged. The other edit stays.

## Acceptance Criteria

1. Any text edit keeps every emoji intact on every replica.
2. An editor commit applies only the person's own change, and concurrent edits elsewhere in the text survive.
3. Two browsers keep both edits when one edits through the editor and the other edits meanwhile.
