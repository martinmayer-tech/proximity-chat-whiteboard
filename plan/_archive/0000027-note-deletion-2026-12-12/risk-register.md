---
title: "Risk Register - Note deletion"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.13.0"
---
# Risk Register - Note deletion

**Feature:** 0000027-note-deletion
**Version:** 0.13.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A stray Backspace deletes a note with no undo | medium | medium | Only a focused canvas with a visible selection reacts | open |
| R-002 | technical | A deletion races an edit or a drag | low | low | Yjs converges on the delete. The editor closes without a write, and `tryWrite` stops the drag | open |
| R-003 | technical | Backspace in the note editor deletes the note | low | high | The outline hides while the editor is open, and the key handler sits on the canvas only | open |
| R-004 | security | Any person on a board can delete any note | high | low | Sign-in limits who opens a board. Board permissions stay out of scope | accepted |
