---
title: "Scope - Registration policy"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.77.0"
---
# Scope - Registration policy

**Feature:** 0000096-registration-policy
**Version:** 0.77.0

## In Scope

- Email check, password rule, and wait rules in the realm file.
- A local mail inbox and a Keycloak volume in Compose.
- A sign-in callback that survives the mail step.

## Out of Scope

- CAPTCHA, password reset, and a list of leaked passwords.
- Mail servers that need a password. The operator sets those in the Keycloak admin console.
- TLS and a production profile. Entry 0000105 holds them.

## Deferred

- None.
