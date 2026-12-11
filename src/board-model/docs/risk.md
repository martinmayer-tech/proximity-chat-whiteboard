---
title: "Board model risk"
summary: "The risk level of board-model and the register rows that touch it."
---
# Risk

The component risk level is medium.

## Register rows

| ID | Description | Likelihood | Impact | Mitigation | Status |
|----|-------------|------------|--------|-----------|--------|
| R-005 | A client writes malformed notes into the shared map | medium | low | `listNotes` validates each note and skips malformed ones | open |

The write functions do not guard against direct writes to the Yjs map. The reader handles that case.
