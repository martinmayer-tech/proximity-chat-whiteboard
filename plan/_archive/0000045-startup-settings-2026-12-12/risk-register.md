---
title: "Risk Register - Startup settings"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.27.0"
---
# Risk Register - Startup settings

**Feature:** 0000045-startup-settings
**Version:** 0.27.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A deployment relies on a blank `HOST` to listen on every interface | low | medium | Compose sets `HOST=0.0.0.0`, and the docs say so | open |
| R-002 | security | Two issuer forms widen the `iss` check | low | low | Both forms name one authority | open |
| R-003 | technical | A startup test depends on the inline parse | low | low | The full suite runs in P2 and P3 | open |
