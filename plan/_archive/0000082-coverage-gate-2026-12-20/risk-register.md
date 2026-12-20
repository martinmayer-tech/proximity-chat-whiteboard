---
title: "Risk Register - Coverage gate"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.64.0"
---
# Risk Register - Coverage gate

**Feature:** 0000082-coverage-gate
**Version:** 0.64.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A lint fix changes server behaviour | low | medium | The full suite runs after the fixes | open |
| R-002 | operational | Type-aware lint slows the CI lint step | high | low | The lint job stays separate from tests | open |
| R-003 | technical | A floor near the measured figure fails on a flaky run | low | low | V8 coverage is stable across runs of one commit | open |
