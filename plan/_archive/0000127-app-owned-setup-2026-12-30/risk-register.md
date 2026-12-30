---
title: "Risk Register - App-owned setup"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.88.1"
---
# Risk Register - App-owned setup

**Feature:** 0000127-app-owned-setup
**Version:** 0.88.1
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The guide names a script that the app doesn't have yet | medium | low | The guide keeps `setup-keycloak.sh` as the other way | open |
| R-002 | technical | The page drifts from the code | low | medium | A test compares its numbers and ports with the code | open |
