---
title: "Security Report - 0000094-voice-listener-visibility"
summary: "Security review of the voice roster and printable names."
---
# Security report - 0000094-voice-listener-visibility

The agent reviewed the diff against `origin/main`. It found no critical or high finding.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| A peer could listen in voice with no cursor and no list entry | `src/canvas-web/src/App.tsx` | Positive | Fixed. The voice bar lists everyone in voice and marks people off the board |
| Person names kept control and bidirectional characters | `src/board-model/src/presence.ts` | Positive | Fixed. `cutName` removes the ADR-0052 class |
| A name made only of hidden characters reads as empty | `src/board-model/src/presence.ts` | Low | Accepted. The colour still marks the person |
| The roster renders names from peers | `src/canvas-web/src/voice-roster.tsx` | Low | Accepted. React escapes text, and a test checks markup stays text |

No credential appears in the diff.

## Risk register cross-check

- R-001 long list: mitigated. The list wraps within 480 pixels.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. None.
