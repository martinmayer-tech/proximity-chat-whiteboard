---
title: "ADR 0088: Audit fixes"
summary: "Nine audits ran for the eighth goal. One row fixes the serious findings, and the backlog holds the rest."
status: "accepted"
component: "sync-server"
version: "0.71.0"
---
# ADR-0088 - Audit fixes

**Feature:** 0000091-audit-fixes
**Decided by:** agent
**Date:** 2026-12-26T16:45:02Z

## Context

The human asked for a full scan of quality, performance, and security. Nine read-only audits ran. The worst finding is a regression from ADR-0083. The server closes a socket at token expiry, and the page then rebuilds the board. That drops the person from voice every 5 minutes with the bundled realm.

## Decision

- **Token refresh:** the page sends each renewed token over the open socket. The server checks it, requires the same user, and moves the expiry timer. A socket with no fresh token still closes at expiry.
- **Resets:** a failed history reset stores the live document. An event stream gets a refusal while its board resets.
- **Failed stores:** the server retries a failed store while people are on the board, and once more at a stop. A reset that works clears an earlier failed store. A reset also waits for a store that runs.
- **Revokes:** the server checks an agent token again once its socket joins the board.
- **Shutdown:** a second stop signal waits for the first stop.
- **History check:** a board under the size floor skips the rebuild, and a larger board rebuilds at most once in 30 seconds.
- **Retired clocks:** the server restores the retired-clock record when a client edits it.
- **Hostile notes:** a rebuild copies only known note fields, and one bad note no longer stops a reapply.
- **Voice links:** an offer with no answer goes out again every 10 seconds on the same link. The answerer repeats its answer at most once in 5 seconds. A review found that a rebuild after a timeout could pair a late answer with the wrong offer.
- **Drawing:** a moved note changes position without a redraw. The grid redraws at most once a frame.
- **Relay:** coturn refuses private, link-local, and shared address ranges as peers.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Undo the expiry close | Smallest change | A dead token keeps a live socket | ADR-0083 closed that hole |
| Rejoin voice after each rebuild | No server change | Audio still cuts out every 5 minutes | A refresh avoids the cut |
| A row per component | Small PRs | Four CI cycles | The units touch separate files, so one PR stays reviewable |

## Consequences

**Positive:**
- A call lasts longer than one access token.

**Negative:**
- Two people behind one private relay network need `TURN_ALLOW_PRIVATE_PEERS`.

**Risks:**
- A token refresh must never switch the user on a socket. The server compares user ids.
