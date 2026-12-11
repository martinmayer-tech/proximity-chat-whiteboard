---
title: "Risk: sync-server"
summary: "Lists the risks in the feature risk register that touch sync-server, with their mitigations."
---
# Risk

Rows come from the risk registers of 0000001-shared-canvas-skeleton and 0000002-board-persistence. The 0000002 rows carry the prefix P2-.

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|-------------|------------|--------|------------|--------|
| R-003 | security | Any client can open any valid board name with no sign-in | high | medium | Compose binds the host port to 127.0.0.1. Sign-in arrives in feature 0000003-oidc-sign-in | accepted |
| R-005 | security | A client writes malformed notes into the shared map | medium | low | `listNotes` validates each note and skips malformed ones | open |
| P2-R-002 | technical | Two servers start at once and race on migrations | low | medium | `pg_advisory_lock` around the runner | open |
| P2-R-003 | technical | A crash drops edits that the debounce has not stored | medium | low | `maxDebounce` 10 s bounds the loss | accepted |
| P2-R-004 | security | A client grows a stored board without limit | medium | medium | The 1 MiB message cap. A size cap is deferred | accepted |
| P2-R-005 | security | A database password lands in the repo | low | high | `trust` auth on a private network with no host port | open |

Until feature 0000003-oidc-sign-in ships, the server admits every client that sends a valid name.
