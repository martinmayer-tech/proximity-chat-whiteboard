---
title: "Discovery - 0000005-voice-chat-mesh"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000005-voice-chat-mesh

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ holds three components and plan/_archive/ holds 0000001 to 0000004` |
| Git pre-flight | `branch claude/determined-cray-gsbaps reset to origin/main at 01f1045 after PR 4 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.4.0`
- Prior features (`plan/_archive/`): 0000001 to 0000004, all 11 DEC 2026.
- Constraining ADRs: ADR-0002 (`sync-server` owns each board), ADR-0007 (user in the connection context), ADR-0008 (presence on awareness, stamped by `sync-server`, unknown fields dropped).
- North-star notes: voice needs WebRTC with a signalling path outside Yjs. The roadmap row puts signalling on the Hocuspocus connection.
- Hocuspocus 4.10 server: `onStateless` receives each client stateless message with its connection. `document.getConnections()` lists connections, and `document.getClients(connection)` gives each connection's awareness client ids. `connection.sendStateless` sends to one connection.
- Hocuspocus provider: `sendStateless(payload)` and an `onStateless` callback.
- ADR-0008 binds one awareness client id per connection. A new presence field needs a schema change in `board-model`.
- No component uses WebRTC or media yet. The north-star stack names no TURN or STUN server.
- Playwright Chromium accepts `--use-fake-device-for-media-stream` and `--use-fake-ui-for-media-stream` for a fake microphone.
- Backlog: 0000011 to 0000016 and 0000018 open. 0000018 (awareness rate cap) touches `sync-server` message limits.
- Repo instructions: none.
