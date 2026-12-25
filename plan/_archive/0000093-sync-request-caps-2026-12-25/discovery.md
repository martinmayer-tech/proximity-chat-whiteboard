---
title: "Discovery - 0000093-sync-request-caps"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000093-sync-request-caps

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-one shipped features` |
| Git pre-flight | `feat/0000093-sync-request-caps, at origin/main e2427f4 after PR 91` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.71.0`.
- Constraining ADRs: ADR-0009 (rate caps), ADR-0016 (size cap), ADR-0030, ADR-0031, ADR-0088.
- Each sync step 1 makes Hocuspocus encode the whole board for the reply. `beforeSync` sees the step type before the reply.
- No cap covers step 1. On a 3.66 MB board, 2,100 bytes of step 1 messages on a paused socket raised heap from 180 MB to 702 MB.
- One socket can open many board connections through session ids. Each connection gets its own awareness and signal caps.
- `connection.webSocket` is the `ws` socket at run time, so `bufferedAmount` shows unsent bytes for the whole socket.
- With auth off, every client is `anonymous`, so a person cap must skip that id. The soak runs 100 such clients.
- Open backlog: this row clears 0000093. Others wait for their rows.
- Repo instructions: None.
