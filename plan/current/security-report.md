---
title: "Security Report - 0000084-peer-input-bounds"
summary: "Security review of the peer and agent response bounds."
---
# Security report - 0000084-peer-input-bounds

An independent subagent reviewed the diff against `origin/main`. It found nothing material.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| A note stored past 1e9 vanishes from pages and the agent | `src/board-model/src/notes.ts` `readNote` | Low | Accepted. The API already refuses such writes, so only a hostile peer can store one |
| The removed anchor check could not fail | `src/board-model/src/notes.ts` | Positive | Each anchor comes from the same text, and the text guard covers a swap |
| Peer names, ids, and positions had no own limit | `presence.ts`, `notes.ts` | Positive | Fixed. Names cut at 64, ids stop at 128, positions stop at 1e9 |
| `agent-mcp` read bodies of any size | `board-client.ts` | Positive | Fixed. The read stops past 8 MiB and decodes the joined bytes once |

`openapi.yaml` already lists the position and size limits. No credential appears in the diff.

## Risk register cross-check

- R-001 far notes vanish: accepted, as above.
- R-002 stall path: mitigated. A stalled body still gives `unreachable`.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. None.
