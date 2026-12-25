---
title: "Risk Register - Relay peer limits"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.71.0"
---
# Risk Register - Relay peer limits

**Feature:** 0000092-relay-peer-limits
**Version:** 0.71.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A host whose relay address is private breaks relayed voice | low | medium | `docs/quirks.md` names `allowed-peer-ip` for that host | open |
| R-002 | technical | The quota refuses a person with many links | low | low | The quota covers 8 links, 3 URLs, and a restart each | open |
