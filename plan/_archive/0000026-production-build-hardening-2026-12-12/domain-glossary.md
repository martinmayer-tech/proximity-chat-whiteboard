---
title: "Domain Glossary - Production build hardening"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.12.0"
---
# Domain Glossary - Production build hardening

**Feature:** 0000026-production-build-hardening
**Version:** 0.12.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Policy | The Content-Security-Policy text that tells the browser which sources the page may use | CSP | REQ-001, REQ-002 |
| Violation | A load or connection the browser blocks because the policy does not allow it | - | REQ-002 |
| Test hook | A `window` property that lets e2e tests read or drive the page | `window.__board`, `window.__voice` | REQ-003 |
| Built page | The output of `vite build`, as nginx or `vite preview` serves it | production build | REQ-002, REQ-003 |
