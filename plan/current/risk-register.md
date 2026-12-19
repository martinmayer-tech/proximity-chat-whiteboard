---
title: "Risk Register - Relay TLS"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.59.0"
---
# Risk Register - Relay TLS

**Feature:** 0000074-relay-tls
**Version:** 0.59.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | reliability | A Chromium update starts to check TURN certificates | low | medium | The TLS run fails loudly. The fix is a trusted test certificate | open |
| R-002 | security | A private key lands in the repo | low | high | CI makes the key at run time. `.gitignore` lists the Compose certificate folder | open |
