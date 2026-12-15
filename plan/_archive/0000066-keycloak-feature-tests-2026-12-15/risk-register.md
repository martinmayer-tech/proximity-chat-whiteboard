---
title: "Risk Register - Keycloak feature tests"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.52.0"
---
# Risk Register - Keycloak feature tests

**Feature:** 0000066-keycloak-feature-tests
**Version:** 0.52.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Parallel sign-ins trip the brute-force guard | medium | low | Each test has its own users | open |
