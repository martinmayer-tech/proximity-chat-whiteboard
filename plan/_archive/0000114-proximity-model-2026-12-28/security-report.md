---
title: "Security Report - 0000114-proximity-model"
summary: "Review of the proximity model: two parsers for values from outside, and no other surface."
---
# Security report - 0000114-proximity-model

Critical: 0 | High: 0 | Medium: 0 | Low: 0

## What the agent checked

- **Input:** each parser copies only the fields it knows, and bounds every number.
- **Credentials, network, and storage:** none.
- **Libraries:** no new version enters the lockfile.

## Open

- None.
