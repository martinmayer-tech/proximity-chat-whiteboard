---
title: "Risk Register - Stream revoke race"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.43.0"
---
# Risk Register - Stream revoke race

**Feature:** 0000040-stream-revoke-race
**Version:** 0.43.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The second check doubles token reads per stream | low | low | the cap holds each token to 5 streams | open |
