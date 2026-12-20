---
title: "Risk Register - Trusted relay certificate"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.63.0"
---
# Risk Register - Trusted relay certificate

**Feature:** 0000078-trusted-relay-certificate
**Version:** 0.63.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The runner image lacks `certutil` | medium | low | The step installs `libnss3-tools` | open |
| R-002 | technical | Chromium checks TURN TLS against another store | low | medium | A local TLS run checks the chain first | open |
