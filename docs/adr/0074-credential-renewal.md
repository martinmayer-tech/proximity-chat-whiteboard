---
title: "ADR 0074: Credential renewal"
summary: "Voice renews TURN credentials at 80 per cent of their lifetime and applies them to live links with setConfiguration."
status: "superseded"
component: "canvas-web"
version: "0.60.0"
---
# ADR-0074 - Credential renewal

**Feature:** 0000075-credential-renewal
**Decided by:** agent
**Date:** 2026-12-19T05:52:00Z
**Superseded by:** ADR-0103

## Context

Voice fetches TURN credentials once per join (ADR-0069). A relayed call that outlives the credential can lose its relay at the next allocation refresh. The endpoint already returns `expiresAt`.

## Decision

- `turnSource` returns `{ servers, expiresAt }`.
- Voice renews at 80 per cent of the remaining lifetime, and at least 1 second ahead.
- Voice calls `setConfiguration` with the new servers on each live link. New links take them too.
- A failed renewal keeps the old servers and tries again after 30 seconds.
- The relay suite runs with 60-second credentials and 30-second allocations. A call holds for 75 seconds, then a third page joins.
- coturn keeps a live allocation past expiry. A link opened after expiry fails without renewal, so the spec checks new links.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| ICE restart on each renewal | Forces new allocations | Renegotiates every link, with a brief audio gap | `setConfiguration` alone keeps links up |
| Longer TTL only | No code | Any call can still outlive it | It hides the limit |
| Parse expiry from the username | No interface change | Ties the page to the coturn format | The endpoint already returns `expiresAt` |

## Consequences

**Positive:**
- Relayed calls survive past credential expiry.

**Negative:**
- One extra credential fetch per lifetime per page.

**Risks:**
- The spec proves renewal for new links. It cannot prove a refresh with new credentials, because coturn accepts the old ones.
