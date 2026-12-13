---
title: "ADR 0041: Outage answers"
summary: "A token check that can't run answers `auth-unavailable` and 503, so the page keeps the sign-in and agents see an outage."
status: "accepted"
component: "sync-server"
version: "0.32.0"
---
# ADR-0041 - Outage answers

**Feature:** 0000059-outage-answers
**Decided by:** agent
**Date:** 2026-12-13T03:56:43Z

## Context

The token check turned every error into `unauthorised`. A key server outage signed people out, and a token store outage made agents report a valid token as invalid.

## Decision

- `auth.ts` keeps `Unauthorised` for jose token faults, and raises `AuthUnavailable` for every other error.
- A token store error in the agent check raises `AuthUnavailable`.
- The WebSocket refuses with reason `auth-unavailable`, and the routes answer 503 `auth-unavailable`.
- The page shows a fixed sentence for `auth-unavailable` and keeps the sign-in.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Answer 500 internal | One code for every fault | Agents can't tell an outage from a bug | 503 names a passing fault |
| Retry the key fetch in the check | Hides short blips | Holds each connection open during the outage | jose already caches the key set |
| Keep unauthorised | No change | Signs people out in every outage | ADR-0036 keeps sign-ins for other faults |

## Consequences

**Positive:**
- People stay signed in through a key server outage, and agents see 503.

**Negative:**
- A new error class must stay mapped in each route.

**Risks:**
- A jose update could add a token fault outside the mapped classes. It would read as an outage and still refuse.
