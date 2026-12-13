---
title: "Risk Register - HTTP body limits"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.35.0"
---
# Risk Register - HTTP body limits

**Feature:** 0000062-http-body-limits
**Version:** 0.35.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | Draining lets a client hold a connection while it sends up to 1 MiB | low | low | the server's request timeout still applies | open |
| R-002 | technical | Clients that check text by code points still send too much | medium | low | the spec text and the tool description now name the unit | open |
