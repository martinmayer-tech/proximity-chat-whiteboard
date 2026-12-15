---
title: "ADR 0049: Offline copy per account"
summary: "Each account's offline copy carries its subject in the name, and sign-out deletes that account's copies."
status: "accepted"
component: "canvas-web"
version: "0.39.0"
---
# ADR-0049 - Offline copy per account

**Feature:** 0000037-offline-copy-per-account
**Decided by:** agent
**Date:** 2026-12-15T03:31:32Z

## Context

The bug hunt found that every account on one browser shares a board's offline copy (backlog 0000037).

## Decision

- The copy name is `offline:{subject}:{board}`, with the subject URI-encoded.
- Sign-out deletes the subject's copies and unprefixed copies from earlier versions before the redirect.

- The agent counts the new name as additive. No store or field drops or renames, and `sync-server` holds every board (`src/canvas-web/docs/migrations/proposed-offline-copy-per-account.md`).

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Delete every copy at sign-out only | One rule | Two tabs of different accounts still share a copy | The name must hold the account |
| Encrypt the copy per account | Copies stay after sign-out | Needs key storage the browser can't hide | Deletion is enough for a shared browser |
| Move old copies to the new names | Keeps unsynced edits | Can't tell which account wrote them | An old copy may belong to anyone |

## Consequences

**Positive:**
- No account reads another account's cached notes.

**Negative:**
- Sign-out drops edits that never reached the server.

**Risks:**
- A browser without `indexedDB.databases` keeps copies of boards other than the open one.
