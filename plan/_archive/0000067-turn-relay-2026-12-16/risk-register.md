---
title: "Risk Register - TURN relay"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.53.0"
---
# Risk Register - TURN relay

**Feature:** 0000067-turn-relay
**Version:** 0.53.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | Page users can read the TURN password | medium | medium | Use it on test and private hosts, and file short-lived credentials as follow-up | open |
