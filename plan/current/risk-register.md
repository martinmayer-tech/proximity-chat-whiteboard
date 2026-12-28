---
title: "Risk Register - Repository safeguards"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.80.0"
---
# Risk Register - Repository safeguards

**Feature:** 0000097-repo-safeguards
**Version:** 0.80.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A new advisory blocks an unrelated pull request | medium | low | Only high and critical ones block, and an override fixes most | accepted |
| R-002 | operational | A required check that never reports blocks every merge | low | high | A test compares the ruleset with the jobs | open |
| R-003 | security | The human never applies the settings | medium | medium | The final report and the row's reply name the steps | open |
