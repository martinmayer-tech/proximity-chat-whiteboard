---
title: "Verification Report - 0000095-board-membership"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000095-board-membership

## What ran

- The real `main.ts` with PostgreSQL 16 and Keycloak 26.4, driven by a script with three accounts and one restart.
- The sign-in browser suite in Chromium against the same Keycloak. CI adds Firefox and WebKit.
- The `sync-server` suite with PostgreSQL 16.
- A clean clone run of lint, typecheck, unit, and end-to-end tests.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 first person | Integration tests on both stores | verified | Of 8 people who open one board at once, one owns it |
| REQ-001 | AC-2 stranger | Live server and browser | verified | The socket gives `not-a-member`, and the page draws no board |
| REQ-001 | AC-3 outage | Integration tests | verified | A failing store gives `auth-unavailable` and records no owner |
| REQ-002 | AC-1 one use | Live server | verified | Two parallel posts of one code gave a 200 and a 403 `invite-invalid` |
| REQ-002 | AC-2 owner only | Live server and integration tests | verified | A member who removes the owner got 403 `not-owner` |
| REQ-002 | AC-3 removal | Live server and integration tests | verified | The open page closed with `not-a-member`. A second board on the same agent socket stayed open |
| REQ-003 | AC-1 issue | Live server and integration tests | verified | A person outside the board got 403 `not-a-member` |
| REQ-003 | AC-2 use | Integration tests | verified | Routes, a socket, and a stream each refuse a former member's token |
| REQ-003 | AC-3 no claim | Integration tests | verified | The board still has no owner after the 403 |
| REQ-004 | AC-1 invite link | Browser and Keycloak | verified | The link survived the sign-in redirect, and the code left the address |
| REQ-004 | AC-2 refused page | Browser and Keycloak | verified | The page names the reason, and **Start a new board** opens a board that the person owns |
| REQ-004 | AC-3 panel | Browser and Keycloak | verified | A removal left one row in the list, and the member's page showed the refusal |

## Also checked on the live server

- Membership and a note survived a restart.
- The operator SQL in the quirks file moved the ownership.
- The server log held no invite code and no token.

## Not checked

- Two server instances side by side. Row 80 covers them.
- The upgrade of a database that holds real boards. The migration only adds tables.
