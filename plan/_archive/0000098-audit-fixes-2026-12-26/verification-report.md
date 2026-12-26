---
title: "Verification Report - 0000098-audit-fixes"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000098-audit-fixes

## What ran

- The sign-in browser suite against Keycloak 26.4, with 75-second tokens.
- The `sync-server` suite with PostgreSQL 16.
- coturn 4.6.1 with the first draft of the relay guard. PR 91 replaced that draft, and CI runs its relay check.
- A clean clone run of lint, typecheck, unit, and end-to-end tests.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 token refresh | Browser and Keycloak | verified | On the old code, voice went from on to off with a new client id. Now the call, id, and camera stay |
| REQ-001 | AC-2 wrong or missing refresh | Integration tests | verified | Another user, a bad token, and an empty token each close the socket |
| REQ-001 | AC-3 silent peer | Unit tests with fakes | verified | The same offer goes out again, and a late answer fits. No test measures real audio after a lost offer |
| REQ-002 | AC-1 failed reset | Integration tests | verified | The live document reaches the store, also with a person online and at a stop |
| REQ-002 | AC-2 stream in reset | Integration tests | verified | The upgrade gets a 409. A unit test covers the check after the open |
| REQ-002 | AC-3 revoke race | Integration tests | verified | The socket closes with 4401 |
| REQ-003 | AC-1 note drag | Unit test on the real view | verified | The container and text stay. No frame time was taken |
| REQ-003 | AC-2 pan | Unit test on the real view | verified | One grid draw for each frame |
| REQ-004 | AC-1 private peers | Live probe | verified | 5 private ranges get a 403, and a public address works |
| REQ-005 | AC-1 hostile note | Unit tests | verified | Neither path throws, and the other notes stay |

## Findings from the P3 reviews

Three reviewers found 6 faults in the row's code or beside it. Each one got a test that failed first, then a fix.

- A late voice answer could pair with the wrong offer.
- A reset after a failed store locked the board until a restart.
- A failed store waited for the last person to leave, and a stop lost it.
- A flood of one repeated offer could delay calls to other people.
- A browser that reorders a stored description broke the repeat check.
- A store that ended after a reset could lock the board or write old history back.

## Merge with main

PRs 90 to 92 landed on `main` before this row shipped. The agent merged them in and ran every suite again. The relay guard comes from PR 91.

## Voice load test

The 8-page voice load test ran out of its 150 seconds in the second clean clone run and in one run alone. The sandbox then took 3.3 seconds for a sample that takes 1.1 seconds at other times. The old and new voice code sent the same signals and settled in the same time. The baseline run took 2.2 minutes of the 2.5.
