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
| R-001 | reliability | Chromium checks TURN certificates and drops a self-signed one | high | medium | The TLS run launches Chromium with `--ignore-certificate-errors`. A real host needs a trusted certificate | mitigated |
| R-002 | security | A private key lands in the repo | low | high | CI makes the key at run time. `.gitignore` lists the Compose certificate folder | open |
