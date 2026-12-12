---
title: "Scope - Voice peer cap"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.10.0"
---
# Scope - Voice peer cap

**Feature:** 0000024-voice-peer-cap
**Version:** 0.10.0

## In Scope

- `MAX_VOICE_LINKS = 8` and the pure `meshLinks` rule in `range.ts`.
- `VoiceMesh` opens, closes, and answers links by the rule.
- Test hooks `setLinkCap` and `clientId` on `window.__voice`.

## Out of Scope

- A marker for voices the cap leaves out.
- A cap that changes with the device's power.

## Deferred

- Nothing deferred.
