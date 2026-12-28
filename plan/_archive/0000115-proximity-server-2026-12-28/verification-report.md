---
title: "Verification Report - 0000115-proximity-server"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000115-proximity-server

## What ran

- The service as a real process, with a real Keycloak 26.4 and LiveKit 1.14.1 (`scripts/stack-smoke.ts`).
- The sample page on another origin, in Chromium here and in all three engines in CI.
- The service against a real LiveKit (`livekit-check/`).
- Three reviews by subagents: security, the service, and the SDK.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 audience | verified | A token with another audience got 401, and a real Keycloak token got in |
| REQ-001 | AC-2 app and origin | verified | A token of an unlisted client and a page of an unlisted origin got refusals |
| REQ-002 | AC-1 one use | verified | The second join with a ticket got 4403 |
| REQ-002 | AC-2 two apps | verified | The same space name in two apps held separate people |
| REQ-003 | AC-1 presence | verified | 400 joins with moves and drops left no lost or stale person for 81 observers |
| REQ-003 | AC-2 limits | verified | 20 people at 20 moves a second took 3.7% of one core |
| REQ-004 | AC-1 speaker's list | verified | A page that forced a subscription from out of range got no audio |
| REQ-004 | AC-2 removal | verified | Audio ended 15 to 27 ms after the removal, and the old token got no entry |
| REQ-005 | AC-1 limits | verified | Text past the rate and size limits got refusals |
| REQ-005 | AC-2 agents | verified | A message from the backend arrived marked as an agent's |
| REQ-006 | AC-1 sample page | verified | Two people saw, read, and heard each other in Chromium, Firefox, and WebKit |
| REQ-006 | AC-2 load | verified | A page with no voice fetched no LiveKit code |
| REQ-007 | AC-1 stack | verified in CI | The `compose` job started the stack, and the smoke test passed |

## Not checked

- Voice through LiveKit in Docker, and a relay for strict networks. Row 91 tests both.
- A real microphone, and a phone.
