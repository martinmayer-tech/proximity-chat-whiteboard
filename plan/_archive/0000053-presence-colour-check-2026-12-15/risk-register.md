---
title: "Risk Register - Presence colour check"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.41.0"
---
# Risk Register - Presence colour check

**Feature:** 0000053-presence-colour-check
**Version:** 0.41.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A future colour list edit drops older clients' states | low | low | `sync-server` stamps each state, so peers read the server's colour | open |
