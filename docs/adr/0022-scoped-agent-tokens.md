---
title: "ADR 0022: Scoped agent tokens"
summary: "sync-server signs agent tokens with HS256, keeps a record of each one in PostgreSQL, and checks scope and revocation on every connection."
status: "proposed"
component: "sync-server"
version: "0.16.0"
---
# ADR-0022 - Scoped agent tokens

**Feature:** 0000030-agent-tokens
**Decided by:** agent
**Date:** 2026-12-12T02:50:01Z

## Context

The north star asks for scoped agent tokens that people can revoke, checked with jose. `sync-server` checks Keycloak tokens on each WebSocket connection and stores boards in PostgreSQL. An agent today can only borrow a person's token, which reaches every board.

## Decision

- `sync-server` signs each agent token as a JWT with HS256 and the `AGENT_TOKEN_SECRET` setting.
- The claims name the owner, the token id, up to 20 boards, `read` or `write` access, and an expiry of at most 90 days.
- A new `agent_tokens` table keeps one record per token: id, owner, name, scope, and dates. It never keeps the token.
- A token works only while its record exists with no `revoked_at`. The check reads the record on each connection.
- A person manages their tokens through `POST`, `GET`, and `DELETE /api/v1/agent-tokens`, with their Keycloak bearer token.
- A revoke closes every open connection of that token.
- A `read` token opens its boards read-only through `connectionConfig.readOnly`.
- Without `AGENT_TOKEN_SECRET`, agent tokens are off.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Random opaque tokens, stored as hashes | No signing secret | Every check needs the database, and the north star names jose | The JWT check refuses a forged token before any query |
| Keycloak client credentials per agent | One token system | Needs Keycloak admin rights per token, and the scope lives outside `sync-server` | Too heavy for a person issuing a token |
| JWT with no record | No table | A token can't be revoked before it expires | The north star asks for revocation |
| A signing key stored in PostgreSQL | No new setting | The database then holds what it takes to mint tokens | A setting keeps the key out of the data |

## Consequences

**Positive:**
- An agent reaches only its boards, with the access its owner chose. Its owner can stop it at once.

**Negative:**
- Each agent connection reads one row. A deployment must set and guard a new secret.

**Risks:**
- A leaked secret lets someone sign tokens. A forged token still needs a live record with a matching id.
- An open connection stays open past its token's expiry until it closes.
