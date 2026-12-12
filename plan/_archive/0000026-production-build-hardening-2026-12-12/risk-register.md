---
title: "Risk Register - Production build hardening"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.12.0"
---
# Risk Register - Production build hardening

**Feature:** 0000026-production-build-hardening
**Version:** 0.12.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A missing source blocks part of the page | medium | high | The e2e test of the built page fails on any violation | open |
| R-002 | technical | PixiJS still needs eval in a path the swap misses | low | high | The same test draws the grid and a note | open |
| R-003 | operational | The dev server sends no policy, so a dev run hides a violation | medium | low | CI runs the built page tests on every PR | open |
| R-004 | security | A new test hook lands outside the guard | low | medium | The bundle check names both hooks | open |
