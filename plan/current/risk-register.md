---
title: "Risk Register - MCP client hardening"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.26.0"
---
# Risk Register - MCP client hardening

**Feature:** 0000044-mcp-client-hardening
**Version:** 0.26.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A hung call holds the process open after stdin closes | low | low | Each call times out after 10 seconds | open |
| R-002 | technical | The body check refuses a valid answer | low | medium | Schemas follow `openapi.yaml`, and the stdio test runs against a real server | open |
| R-003 | security | A proxy in front of `sync-server` redirects on purpose | low | low | The operator sets the final URL | open |
