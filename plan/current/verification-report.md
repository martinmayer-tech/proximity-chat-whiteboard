---
title: "Verification Report - 0000093-sync-request-caps"
summary: "Each acceptance criterion checked by running the software or reading the files it governs."
---
# Verification report - 0000093-sync-request-caps

## What ran

- Unit tests of the sync request check and the connection count.
- Integration tests against a running server with raw Hocuspocus frames, a paused reader, person tokens, and an agent token.
- The full `sync-server` suite and the App CI run on PR 92.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 socket cap | Raw frames on a running server | verified | The eleventh step 1 closed the board connection with `sync-rate-limited` |
| REQ-001 | AC-2 slow reader | A paused socket on a running server | verified | The server logged one `slow-reader` refusal once its send buffer passed the cap |
| REQ-001 | AC-3 normal page | A provider joins a board | verified | No refusal logged |
| REQ-002 | AC-1 socket and person caps | Raw frames with person and agent tokens | verified | The ninth connection on a socket closed. With 32 person connections open, the owner's agent connection closed |
| REQ-002 | AC-2 release | Unit test of the count | verified | A closed connection frees its place |
