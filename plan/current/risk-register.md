---
title: "Risk Register - Size cap estimate"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.22.0"
---
# Risk Register - Size cap estimate

**Feature:** 0000055-size-cap-estimate
**Version:** 0.22.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Large boards measure more often | medium | low | The measure costs one state encode, and only past 3/4 of the cap | open |
| R-002 | security | A 4 MiB message holds memory while it parses | low | low | The cap bounds it, and each connection handles one message at a time | open |
| R-003 | technical | A struct adds more than 32 bytes of state | low | medium | REQ-001 AC-1 uses the largest client id and checks the real size | open |
