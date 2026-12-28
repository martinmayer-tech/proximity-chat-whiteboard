---
title: "Backlog Entry: 0000125 - A relay of its own"
summary: "One signed-in person can take every place on the shared relay, so people on strict networks lose sound."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000125 - A relay of its own

**Source feature:** 0000122-shared-server-deployment

**Source phase:** P3

**Deferral source:** security review

**Date filed:** 2026-12-28

---

## Problem

coturn limits each user name to 12 relays, and all names together to 40. LiveKit makes a new name on each join, valid for an hour. A person with a space ticket can join four times and hold all 40 relays.

Then nobody else gets a relay. Only people who can't reach ports 7881 and 7882 need one. Until Event Storming moves its voice, its own calls share the 40.

## Suggested Action

- Give LiveKit a coturn of its own, with its own ports, quota, and certificate.
- Or have `proximity-server` make the relay credentials, with one name for each person.

## Why Deferred

The attacker must be a signed-in member of a small group. The guide in `deploy/shared-server/README.md` says how to see it and how to end it.
