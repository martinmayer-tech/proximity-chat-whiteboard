---
title: "Verification Report - 0000031-agent-api"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000031-agent-api

## What ran

- Vitest for `sync-server` in Node, against a real Hocuspocus server and a local key set server in place of Keycloak.
- Agents over real HTTP with `fetch` and over a real `ws` client, beside people on real Hocuspocus providers.
- `main.ts` once, which started and stopped cleanly.
- Mutation runs without the size check and without the stream close on revoke.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 route matching | Unit run | verified | `test-req-001-api-rules.test.ts:5` passes |
| REQ-001 | AC-2 request rules | Unit run | verified | `test-req-001-api-rules.test.ts:15` passes for seven bad requests |
| REQ-001 | AC-3 rate cap | Unit run | verified | `test-req-001-api-rules.test.ts:31` passes |
| REQ-002 | AC-1 edits reach people | HTTP and WebSocket run | verified | `test-req-002-note-routes.test.ts:34` passes. Edits reached the person in 19, 15, and 12 ms |
| REQ-002 | AC-2 refusals | HTTP run | verified | `test-req-002-note-routes.test.ts:67` passes for 401, 403, 404, 400, and 429 |
| REQ-002 | AC-3 size cap | HTTP run | verified | `test-req-002-note-routes.test.ts:96` passes, and fails without the size check |
| REQ-003 | AC-1 notes on open and change | WebSocket run | verified | `test-req-003-event-stream.test.ts:41` passes. A change arrived in 102 ms |
| REQ-003 | AC-2 upgrade refusals | WebSocket run | verified | `test-req-003-event-stream.test.ts:61` passes with HTTP 401, 401, and 403 |
| REQ-003 | AC-3 revocation | WebSocket run | verified | `test-req-003-event-stream.test.ts:71` passes. The stream closed in 2 ms |
| NFR-001 | REST edit within 500 ms | HTTP run | verified | As REQ-002 AC-1 |
| NFR-002 | Stream message within 500 ms | WebSocket run | verified | As REQ-003 AC-1 |
