---
title: "Risk Register - ESLint in CI"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.8.0"
---
# Risk Register - ESLint in CI

**Feature:** 0000022-workspace-eslint
**Version:** 0.8.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A lint fix changes runtime behaviour | low | medium | The full suite runs after the fixes | open |
| R-002 | technical | A React hooks rule flags a pattern the board view needs | medium | low | A scoped disable comment with its reason | open |
| R-003 | security | A new dev dependency carries a supply chain risk | low | medium | Exact versions in the lockfile. The packages stay out of the Docker images | open |
| R-004 | technical | Assumption A-001: few findings in shipped code | medium | low | P2 logs each fix | open |
