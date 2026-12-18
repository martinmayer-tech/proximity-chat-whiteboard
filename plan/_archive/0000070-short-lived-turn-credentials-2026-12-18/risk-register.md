---
title: "Risk Register - Short-lived TURN credentials"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.56.0"
---
# Risk Register - Short-lived TURN credentials

**Feature:** 0000070-short-lived-turn-credentials
**Version:** 0.56.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A signed-in person can share a minted credential | low | low | Each credential expires after `TURN_TTL_SECONDS`, default 3600 | open |
| R-002 | reliability | A slow credential fetch delays voice join | low | low | The fetch gives up after 5 seconds and keeps the static servers | open |
