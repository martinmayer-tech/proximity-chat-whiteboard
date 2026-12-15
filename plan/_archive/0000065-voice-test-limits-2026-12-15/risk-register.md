---
title: "Risk Register - Voice test limits"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.38.0"
---
# Risk Register - Voice test limits

**Feature:** 0000065-voice-test-limits
**Version:** 0.38.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A retry hides a real but rare slow link | low | low | each try must meet the same limit, and the closest miss shows in the failure | open |
