---
title: "Security Report - 0000123-service-load-check"
summary: "Review of the whole service, above all where its parts meet."
---
# Security report - 0000123-service-load-check

Critical: 0 | High: 0 | Medium: 0 | Low: 1

## What the agent checked

- **Apps:** spaces, tickets, limits, and audio rooms stay apart.
- **Tokens:** issuer, audience, expiry, and role.
- **Removal:** no race let a removed person stay.
- **Audio token:** one room, no data, and no admin right.
- **Text and names:** cleaned, and shown as text.
- **Fixed before the merge:** message memory that one person could fill, and extra voices that listeners took.

## Open

- Medium: one signed-in person can take every place on a shared relay (backlog 0000125).
