---
title: "Security Report - 0000085-voice-signalling-hardening"
summary: "Security review of the voice signal bounds."
---
# Security report - 0000085-voice-signalling-hardening

An independent subagent reviewed the diff against `origin/main`. It found one medium gap, now fixed.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| A peer could force endless rebuilds with fresh offers, outside the budget | `src/canvas-web/src/voice.ts` `onSignal` | Medium | Fixed. A fresh offer spends the same budget. A test sends 10 offers |
| Budget entries stayed for every wanted peer until leave | `voice.ts` `overBudget` | Low | Fixed. A peer with no recent rebuild keeps no entry |
| One timer serves every peer over budget | `voice.ts` `overBudget` | Low | Accepted. A second peer may wait up to 60 s more. No peer blocks another for good |
| Stale answers reached `setRemoteDescription` | `voice.ts` | Positive | Fixed. Only `have-local-offer` takes an answer |
| Queued candidates had no limit | `voice.ts` | Positive | Fixed. 64 per link |

No credential appears in the diff.

## Risk register cross-check

- R-001 real answer dropped: mitigated. Each rebuild sends a fresh offer with its own answer. The e2e voice suites pass.
- R-002 flapping link waits: mitigated by the window timer.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. None.
