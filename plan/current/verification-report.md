---
title: "Verification Report - 0000121-whiteboard-on-service"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000121-whiteboard-on-service

## What ran

- The voice suite with LiveKit, `proximity-server`, `sync-server`, and the page.
- The sign-in suite with a real Keycloak 26.4.
- The `sync-server` suite with PostgreSQL 16.
- Two reviews by subagents: the ticket route and the page.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 members only | verified | A person who is no member and an agent token got refusals |
| REQ-001 | AC-2 removal | verified | The removed person lost voice, also with a page that ignores the board |
| REQ-002 | AC-1 voice | verified | Two members heard each other within 3 seconds in Chromium, Firefox, and WebKit |
| REQ-002 | AC-2 roster | verified | A person out of voice saw who talks and who is muted |
| REQ-002 | AC-3 no service | verified | A build with no service and a stack with no sign-in each showed a sentence |
| REQ-003 | AC-1 nothing left | verified | A search found the old names in past records and in notes on LiveKit's own relay |
| REQ-003 | AC-2 tests | verified | The changelog lists each old voice test that went, with its reason |

## Not checked

- A relay for strict networks. Row 91 adds and tests it.
- A real microphone, and a phone.
