---
title: "Feature Brief - 0000043-note-text-schema"
summary: "Note text edits stay exact beside embeds, markup types never show as text, and every replica reads the same characters."
---
# Feature Brief - Note text schema

## Business Goal

People and agents expect a note to hold exactly the text they typed. Today another client can add an embed that makes every later edit land one place off. A markup type shows its tags as text, and a lone surrogate reads differently on each replica.

## Features

- US-001: As a person editing a note, I want my edit to give exactly the text I typed, whatever another client stored in it.
- US-002: As a person reading a board, I want no markup to show as note text.
- US-003: As a person on a shared board, I want every replica to show the same characters.

## Target Architecture

### Components

`board-model`.

### Data Ownership

No change. `sync-server` owns board state, and `board-model` defines its schema.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- An edit on a note whose text holds an embed replaces the whole text, which drops the embed.
- A note whose text isn't exactly a `Y.Text` reads as malformed.
- Writers turn each lone surrogate into U+FFFD before they store text.

### Out of Scope

- Long text that overflows its note (backlog 0000049).
- Server-side checks on raw Yjs updates.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Every replica reads the same text after a sync.

## Scenario Paths

- Happy path: a person edits a plain note, and only the changed range changes.
- Failure path: another client adds an embed. The person's next edit stores exactly their text, and the embed goes.

## Acceptance Criteria

1. An edit on a note with an embed stores exactly the new text, through `setNoteText` and through an editor commit.
2. A note whose text is a `Y.XmlText` stays out of `listNotes`, and edits to it fail with `BoardModelError`.
3. Text with a lone surrogate reads the same on every replica, through create, set, and commit.
