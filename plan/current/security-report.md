# Security Report - Note deletion

**Feature:** 0000027-note-deletion
**Version:** 0.13.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** board-model, canvas-web
**Review Scope:** the diff against `origin/main`

The feature adds a note deletion to `board-model` and a selection with delete keys to `canvas-web`. It changes no stored schema and no package.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-2701 | low | integrity | board-model | Any person on a board can delete any note, and no undo exists | Sign-in limits who opens a board. Board permissions and undo stay out of scope | accepted |
| S-2702 | low | integrity | canvas-web | A stray Backspace could delete a note | Only the focused canvas with a visible selection reacts (`src/canvas-web/src/board-view.ts:189`). The editor textarea keeps its own keys | mitigated |

`deleteNote` looks up the id in the notes map and writes nothing for an unknown id (`src/board-model/src/notes.ts:157`). The delete button sets its label as text content and runs no markup. No endpoint, query, file path from user input, or credential appears in the diff.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
