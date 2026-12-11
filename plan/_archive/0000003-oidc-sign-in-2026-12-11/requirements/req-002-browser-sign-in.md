---
title: "Requirement: REQ-002 - Browser sign-in"
summary: "canvas-web signs people in through Keycloak with oidc-client-ts and shows their name."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-002 - Browser sign-in

**Feature:** 0000003-oidc-sign-in
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I sign in through Keycloak and see my name on the board, so that others can tell who I am later.

## Functional Requirements
- With `VITE_OIDC_AUTHORITY` set, `canvas-web` uses an oidc-client-ts `UserManager` with the code flow and PKCE. Its client id comes from `VITE_OIDC_CLIENT_ID`, default `canvas-web`.
- A signed-out page shows a **Sign in** button and no board.
- Sign-in keeps the board hash in the OIDC state and restores it after the callback.
- A signed-in page shows the board, the user's name, and a **Sign out** button.
- The provider sends the access token as its `token`.
- oidc-client-ts keeps the session in session storage and renews the token in the background.
- With no `VITE_OIDC_AUTHORITY`, the page skips sign-in, as in 0.2.0.

## Acceptance Criteria
- [ ] AC-1: Sign in and return
  - Given a signed-out page on `#team-a` and a user in the realm
  - When the person signs in at Keycloak
  - Then the page shows board `board:team-a`, the user's name, and no connection banner
- [ ] AC-2: Sign out
  - Given a signed-in page
  - When the person selects **Sign out**
  - Then the page shows the **Sign in** button and no board

## Dependencies
- REQ-001 for the server check.
- oidc-client-ts 3.5.0.

## Input Validation

- [ ] Input source: the OIDC callback query and the board hash
- [ ] Allowed character pattern: oidc-client-ts checks `state` and `code`. The hash keeps `^[a-z0-9-]{1,64}$`
- [ ] maximum length: 70 characters for the hash
- [ ] Failure behaviour: a failed callback shows the signed-out page
- [ ] Logging policy: no logging in the browser
