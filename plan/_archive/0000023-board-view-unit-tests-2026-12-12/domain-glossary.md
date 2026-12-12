---
title: "Domain Glossary - Board view unit tests"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.9.0"
---
# Domain Glossary - Board view unit tests

**Feature:** 0000023-board-view-unit-tests
**Version:** 0.9.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Hit test | Finding the topmost note that holds a world point | `noteAt` | REQ-001 |
| Drag | A pointer held down on a note or on the board, until release | pan drag, note drag | REQ-001 |
| Grab offset | The world distance from a note's corner to the point the pointer took it at | `offset` | REQ-001 |
| Editor box | The screen position and size of the text editor over a note | `editorBox` | REQ-002 |
| Note diff | The ids of notes added, changed, and removed between two note lists | `diffNotes` | REQ-003 |
