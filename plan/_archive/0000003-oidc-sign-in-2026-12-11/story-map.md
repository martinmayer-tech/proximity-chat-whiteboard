---
title: "Story Map - 0000003-oidc-sign-in"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000003-oidc-sign-in

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Guard boards | Refuse a connection with no token | US-001 | REQ-001 |
| Guard boards | Refuse an expired, forged, or wrong-audience token | US-001 | REQ-001 |
| Guard boards | Record the user of each accepted connection | US-001 | REQ-001 |
| Guard boards | Fail closed when no issuer is set | US-001 | REQ-001 |
| Sign in | Offer sign-in on a signed-out page | US-002 | REQ-002 |
| Sign in | Return to the same board after sign-in | US-002 | REQ-002 |
| Sign in | Register a new account | US-002 | REQ-002 |
| Sign in | Show the user's name | US-002 | REQ-002 |
| Sign in | Sign out | US-002 | REQ-002 |
| Sign in | Reset a forgotten password | none | gap: out of scope |
| Run the stack | Start Keycloak with the realm in Compose | US-003 | REQ-003 |
| Run the stack | Run the sign-in test in CI | US-003 | REQ-003 |

## Gaps

- Reset a forgotten password: the brief does not state it, and Keycloak needs a mail server for it. The step goes to out of scope.
