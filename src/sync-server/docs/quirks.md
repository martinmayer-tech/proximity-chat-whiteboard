---
title: "Quirks: sync-server"
summary: "Records the known behaviours of sync-server that differ from what a reader might expect."
---
# Quirks

## Health reply relies on a falsy throw

`onRequest` writes the health reply and then throws `undefined`. Hocuspocus treats a falsy rejection as a sent response. A Hocuspocus upgrade that changes this rule can overwrite the reply or fail the request.

## Listening interface

The server listens on `127.0.0.1` by default. Compose sets `HOST` to `0.0.0.0` inside the container and publishes the port on `127.0.0.1` only.

## Memory mode

With `DATABASE_URL` unset, boards live in a map inside the process. They outlive the last connection, and a restart loses them. The map never shrinks, so memory mode suits only development and tests. The server logs a warning at start. Unit and end-to-end tests use this mode.

## Storage tests need TEST_DATABASE_URL

The PostgreSQL tests skip unless `TEST_DATABASE_URL` names an admin connection. Each test creates and drops its own database. CI sets the variable.

## Board history grows with edits

A Yjs document keeps a small struct for each overwritten edit, so a busy board grows while it stays open. In the soak, 60 clients made about 5,400 edits in 3 minutes. The server heap grew 3.1 MiB and the stored state reached 124 KiB (ADR-0070). In the long soak, 100 clients made 29,938 edits in 10 minutes. The heap grew 14 MiB in a straight line, and the stored state reached 637 KiB (ADR-0075).

## Soak needs TEST_DATABASE_URL

`pnpm --filter sync-server run soak` skips without `TEST_DATABASE_URL`. `SOAK_CLIENTS` takes 50 to 100 and `SOAK_SECONDS` takes 30 to 1800. A child process runs the clients, so the heap samples cover the server alone.

## Store timing

A store runs 2 s after the last edit and at most 10 s after the first unstored edit. A crash loses edits since the last store.

## Auth-disabled wins

`AUTH_DISABLED=true` wins over `OIDC_ISSUER`. That one variable opens the stack to clients with no token, so the server logs a warning at start.

Compose passes `AGENT_TOKEN_SECRET` from the host, and an empty value turns agent tokens off. With `AUTH_DISABLED=true`, any client can issue agent tokens as `anonymous`. Each agent token still opens only its own boards.

## One awareness client per connection

Each connection binds the first awareness client id it sends. A client that sends states for a second id loses those states, and the log says `other-client`.

## A ticket checks the membership twice

A removal can run while the proximity service issues a ticket. The removal then finds no ticket to void, so the route checks the membership again before it answers. The unused ticket expires after 60 seconds.

## Only one server ends the voice of a removed person

Every server on the database closes its own connections of a removed person. Only the server that took the removal calls the proximity service. Its tries live in memory, so a crash loses them.

## Rate caps use fixed windows

Each cap counts messages in fixed windows per connection, or per socket for sync requests. A burst across a window edge can pass up to twice the cap in one second.

## Error log

`main.ts` logs one JSON line with `msg` `error` at level 50 for a failed listen, an uncaught exception, or an unhandled rejection. Then the process exits with code 1.

## History checks run rarely

A board under `minBytes` never measures its history. A larger board measures at most once in 30 seconds, because each measure rebuilds the board (ADR-0092).

## A reset trims the archive for good

Each reset deletes the board's archive rows past the limit (ADR-0095). To keep a state for longer, copy its row to a table of your own. A board that never resets again keeps its rows.

## A reset keeps its board loaded

A board can't unload while its history reset waits for the store. A failed reset then stores the live document, so no edit goes missing (ADR-0092).

## Clients can't change the retired clocks

The server reads the retired-clock record at load and restores it after any client edit. It can't repair a record that a client forged before version 0.74.0 (ADR-0092).

## Upgrade sockets need their own error listener

Node removes the socket's error listener when it passes the socket to an upgrade handler. `onUpgrade` adds one first, so a client that resets a refused upgrade can't stop the process.

## The first person to open a board owns it

A board from before version 0.76.0 has no recorded member, so the first signed-in person to open it owns it (ADR-0093). `board:lobby` follows the same rule. An agent token can't claim a board, so it stops until its owner opens the board.

An operator lists the owners with `SELECT board, name, user_id FROM board_members WHERE role = 'owner'`. If the wrong person claimed a board, give it to the right one, then restart the server to close open sockets. The Keycloak admin console shows the user id.

```sql
BEGIN;
DELETE FROM board_members WHERE board = 'board:team-a';
DELETE FROM board_invites WHERE board = 'board:team-a';
INSERT INTO board_members (board, user_id, name, role) VALUES ('board:team-a', '{user id}', '{name}', 'owner');
COMMIT;
```

The board's notes stay. If someone deletes a Keycloak account and makes it again, its user id changes, and it needs the same steps. The new owner invites the other members again.

Memory mode loses membership at a restart. The first person to reconnect then owns the board, which may not be the old owner.

## One board needs one server

Each server holds its own copy of an open board, and the later store wins. Two servers with people on the same board can lose edits. Revokes and removals do reach every server on the database (ADR-0099), which covers a short overlap during a deployment.

## The revocation listener needs a direct database link

The server listens on the channel `board_access` through a connection of its own. A pooler such as PgBouncer in transaction mode drops `LISTEN` without an error. Revokes and removals from other servers then arrive only when a token expires or a client reconnects. Point `DATABASE_URL` at PostgreSQL itself.

## Member names are a snapshot

`board_members.name` holds the name from the token at the join. A later change in Keycloak doesn't reach it.
