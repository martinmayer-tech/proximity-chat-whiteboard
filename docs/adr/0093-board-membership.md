---
title: "ADR 0093: Board membership"
summary: "The first signed-in person to open a board owns it. The owner invites members with one-time links, and only members get in."
status: "accepted"
component: "sync-server"
version: "0.76.0"
---
# ADR-0093 - Board membership

**Feature:** 0000095-board-membership
**Decided by:** agent
**Date:** 2026-12-28T00:07:15Z

## Context

Any signed-in account could open any board by name, and issue agent tokens for it. The human chose an owner with invited members on 2026-12-25 (ADR-0088). No stored record names the owner of an existing board, and the human set no rule for them.

## Decision

- **Owner:** the first signed-in person to open a board with no recorded member owns it. Old and new boards follow the same rule. One account owns at most 200 boards.
- **Members:** only the owner and the members open the board. Everyone else gets `not-a-member`, and close code 4403 on an open connection.
- **Invites:** the owner creates a one-time link that lasts 7 days. The server stores only the SHA-256 hash of its code. The code sits in the address fragment, so no server log holds it.
- **Agent tokens:** a token needs its owner to be a member, at issue and at each use. Neither one claims a board.
- **Outage:** a membership check that can't run refuses with `auth-unavailable`, as in ADR-0041.
- **Auth off:** the server makes no membership check, since every client is one anonymous user.
- **Lobby:** `board:lobby` follows the same rule. A refused person can start a new board from the page.
- **Offline copy:** a refused person's page hides their local copy but keeps it. Sign-out deletes it, as in ADR-0049.
- **Schema:** migration 0004 adds `board_members` and `board_invites`. The change is additive.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Lock existing boards until an operator names an owner | No stranger can claim one | Every team stops on the day of the upgrade | The exposure is no wider than before |
| Take the owner from old agent tokens | Uses a stored record | Anyone could issue those tokens | The record proves nothing |
| Invite by username or email address | No link to leak | The sign-in token holds no email address, and the server can't look up accounts | It needs a new identity integration |
| Keep the lobby open to all | A shared first page | Any account could still read it | The goal is that only members open a board |

## Consequences

**Positive:**
- A stranger who knows a board name reads and writes nothing.

**Negative:**
- After the upgrade, an agent token stops until its owner opens the board.
- A team needs an invite for each person on an existing board.

**Risks:**
- A stranger can open an existing board first. The operator can then change its owner with SQL.
- A removal closes connections on one instance only, until row 80 ships.
