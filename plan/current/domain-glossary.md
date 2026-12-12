---
title: "Domain Glossary - Note text integrity"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.19.0"
---
# Domain Glossary - Note text integrity

**Feature:** 0000034-note-text-integrity
**Version:** 0.19.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Surrogate pair | Two UTF-16 code units that encode one character, such as an emoji | pair | REQ-001, REQ-003 |
| Text edit | The object that `beginTextEdit` returns for one editor session | edit | REQ-002, REQ-003 |
| Relative position | A Yjs position tied to a character, not an index | - | REQ-002 |
| Commit | Writing the editor's change into the note text | - | REQ-002, REQ-003 |
