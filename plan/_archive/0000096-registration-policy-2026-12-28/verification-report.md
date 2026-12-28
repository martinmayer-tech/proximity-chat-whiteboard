---
title: "Verification Report - 0000096-registration-policy"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000096-registration-policy

## What ran

- Keycloak 26.4.0 from its release archive, with a fresh import of the realm file.
- The sign-in browser suite in Chromium against it, with a test mailbox on port 1025.
- A script that made failed sign-ins 1.15 seconds apart.
- The Compose job in CI, because this session has no Docker.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 email check | Browser and script | verified | Before the mail link, a second tab got the sign-in form, and a direct sign-in got "Account is not fully set up" |
| REQ-001 | AC-2 password rule | Browser | verified | Keycloak named the 12-character minimum, then the match with the username. A password equal to the email address led to **Update password**, and no session |
| REQ-001 | AC-3 wait | Script | verified | After 9 failures the right password worked. After 10 in a row it failed. Two failures within a second also started a wait |
| REQ-002 | AC-1 inbox | CI Compose job | verified in CI | `account-smoke.ts write` reads the mail back from the inbox |
| REQ-002 | AC-2 kept accounts | CI Compose job | verified in CI | `account-smoke.ts read` finds the same id after a new container, and after the upgrade steps |
| REQ-002 | AC-3 locked inbox | Test of the Compose file | verified | Pinned digest, read-only root, no capabilities, and a loopback port |
| REQ-003 | AC-1 first tab | Browser | verified | The first tab signed in, joined the board, and dropped the code from its address. It also did with a second sign-in tab open. Both tests passed 4 times in a row |
| REQ-003 | AC-2 mail tab | Browser | verified | The mail tab pointed back to the first tab |
| REQ-003 | AC-3 no loop | Unit test | verified | A second expiry shows **Sign in** and keeps the board |

## Before the fix

A probe on the old page lost the invite in both tabs. The mail tab opened with no board, and the first tab kept the error in its address.
