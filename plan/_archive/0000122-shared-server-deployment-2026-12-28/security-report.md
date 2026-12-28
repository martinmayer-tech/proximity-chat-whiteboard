---
title: "Security Report - 0000122-shared-server-deployment"
summary: "Review of the shared server files, the Keycloak script, the guides, and the CI job."
---
# Security report - 0000122-shared-server-deployment

Critical: 0 | High: 0 | Medium: 0 | Low: 1

## What the agent checked

- **Caddy:** 45 encoded, mixed-case, and dot-segment paths never reached the webhook, the health check, or the admin API.
- **Relay rule:** no TCP relay, and one private address.
- **Client address:** Caddy replaced a forged one.
- **Script:** no secret in arguments or output.
- **Fixed before the merge:** 4 low findings. They were a token in Caddy's log, a secret in the process list, a certificate reload, and an unsafe undo.

## Open

- Medium: one signed-in person can take every place on the shared relay. Backlog entry 0000125 holds it, and the guide says how to end it.
