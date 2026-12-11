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
| P4-R-001 | A client claims another person's name on its cursor | medium | high | `stampPresence` sets the user from the connection, not the client | open |
| P7-R-004 | A crafted voice position reaches a gain or panner with a non-finite value | low | medium | `parseVoice` bounds each coordinate to 1e9, and sync-server drops a bad state | open |
| P5-R-002 | A client floods a peer with large signals | medium | medium | `parseSignal` refuses a signal above 16384 bytes. sync-server caps each connection at 60 signals per second | open |

The write functions do not guard against direct writes to the Yjs map. The reader handles that case.
