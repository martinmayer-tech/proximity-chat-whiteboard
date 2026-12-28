---
title: "Scope - Board membership"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.76.0"
---
# Scope - Board membership

**Feature:** 0000095-board-membership
**Version:** 0.76.0

## In Scope

- An owner and a member list for each board, with checks on every way into a board.
- One-time invite links, invite cancellation, and member removal.
- Agent tokens that follow their owner's membership.
- A member panel, and a page for a refused person.
- A longer limit for the nightly mutation job.

## Out of Scope

- More than one owner, and read-only members.
- A member who leaves a board without the owner.
- Membership checks with auth off.

## Deferred

- Ownership transfer in the page. Until then, the operator sets an owner with SQL.
- A list of a person's boards. Until then, people keep their own links.
