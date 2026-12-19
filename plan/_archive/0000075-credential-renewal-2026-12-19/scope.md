---
title: "Scope - Credential renewal"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.60.0"
---
# Scope - Credential renewal

**Feature:** 0000075-credential-renewal
**Version:** 0.60.0

## In Scope

- A renewal timer in voice, and `setConfiguration` on each live link.
- A relay run whose call outlives its first credential.

## Out of Scope

- Server changes.
- ICE restarts.

## Deferred

- Nothing deferred.
