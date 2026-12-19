---
title: "Risk Register - Credential renewal"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.60.0"
---
# Risk Register - Credential renewal

**Feature:** 0000075-credential-renewal
**Version:** 0.60.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | reliability | coturn rejects an allocation refresh with an expired username, or Chromium keeps the old credentials | medium | high | coturn accepts refreshes past expiry. New links use renewed credentials | mitigated |
| R-002 | performance | The long relay run adds about 100 seconds to CI | high | low | It runs once, in the plain relay pass | accepted |
