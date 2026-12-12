---
title: "Risk Register - Agent API"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.17.0"
---
# Risk Register - Agent API

**Feature:** 0000031-agent-api
**Version:** 0.17.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A REST edit bypasses the size cap | low | high | The same `createSizeCap` check, and a test with a small cap | open |
| R-002 | security | A read token or an out-of-scope board gets an edit through | low | high | One check per request for scope and access, and tests for both | open |
| R-003 | operational | Copies of a large board per edit load the server | low | medium | 20 requests per second per token, and the 4 MiB cap | open |
| R-004 | operational | Open streams keep boards in memory | medium | low | Revocation closes them. Each stream holds one board | open |
| R-005 | technical | A direct connection disconnect drops people from the board | low | high | The route test keeps a person connected through every edit | open |
