---
title: "Risk Register - Offline copy per account"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.39.0"
---
# Risk Register - Offline copy per account

**Feature:** 0000037-offline-copy-per-account
**Version:** 0.39.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | Sign-out deletes edits that never reached the server | medium | low | the person chose to sign out, and the account's data must not stay on a shared browser | open |
