---
title: "Risk Register - Agent tokens"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.16.0"
---
# Risk Register - Agent tokens

**Feature:** 0000030-agent-tokens
**Version:** 0.16.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A leaked `AGENT_TOKEN_SECRET` lets someone sign tokens | low | high | Each token also needs a live record with its id. A new secret voids every token | open |
| R-002 | security | A read token edits a board | low | high | `connectionConfig.readOnly`, and a test that sends an edit | open |
| R-003 | security | A token outlives its owner's account | medium | medium | Every token expires within 90 days, and its owner can revoke it | open |
| R-004 | security | A token reaches logs or the database | low | high | The table holds no token, and the logs name only the token id | mitigated |
| R-005 | operational | An open connection stays past its token's expiry | medium | low | Revocation closes it. Expiry closing is out of scope | open |
| R-006 | technical | The PostgreSQL tests run only where `TEST_DATABASE_URL` is set | medium | medium | CI sets it, and the build session runs a local PostgreSQL 16 | open |
