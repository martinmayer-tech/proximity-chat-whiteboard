---
title: "Security Report - 0000121-whiteboard-on-service"
summary: "Review of the ticket route, removals, and the page's voice code."
---
# Security report - 0000121-whiteboard-on-service

Critical: 0 | High: 0 | Medium: 0 | Low: 1

## What the agent checked

- **Tickets:** members only, one route, and a second membership check after the ticket arrives.
- **Races:** 150 removals against 600 ticket requests on two replicas left nobody in.
- **Limits:** caps per person on tickets and member changes, and a bounded list of open removals.
- **Page:** the microphone stops on a board switch, a sign-out, and an unmount.
- **Policy:** the page's CSP gained the service's WebSocket and LiveKit's address, and lost nothing else.
- **Logs:** no token, ticket, or secret.
- **Fixed before the merge:** 3 findings on the server and 4 on the page.

## Open

- A crash of `sync-server` during the retries of a removal loses that removal. The person's own sign-in then limits their stay.
