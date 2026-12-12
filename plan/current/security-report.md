# Security Report - Production build hardening

**Feature:** 0000026-production-build-hardening
**Version:** 0.12.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature adds a Content-Security-Policy to the built page and removes test hooks from production builds. It changes no stored schema and no package.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-010 | low | hardening | canvas-web | nginx sent no security headers | The build writes a policy meta tag (`src/canvas-web/vite.config.ts:6`, `src/canvas-web/src/csp.ts:21`), and nginx sends `frame-ancestors 'none'` (`src/canvas-web/nginx.conf:5`) | mitigated |
| S-008 | low | data-exposure | canvas-web | `window.__board` existed in production builds | `App.tsx` sets it only when `import.meta.env.DEV` holds (`src/canvas-web/src/App.tsx:114`) | mitigated |
| S-1002 | low | availability | canvas-web | The `setLinkCap` hook let a page script raise its own cap | `window.__voice` exists on the dev server only (`src/canvas-web/src/App.tsx:76`) | mitigated |
| S-2601 | low | hardening | canvas-web | With no `VITE_SYNC_URL`, `connect-src` allows `ws` and `wss` on port 1234 of any host | Set `VITE_SYNC_URL` for a hosted build, so the policy names one host | accepted |
| S-2602 | low | hardening | canvas-web | A meta policy applies only after the browser parses it | The plugin puts the tag first in `head`, before every script | accepted |

`script-src 'self'` allows no inline script and no eval. `main.tsx` imports `pixi.js/unsafe-eval`, which swaps PixiJS's generated code for fixed functions. No endpoint, query, file path from user input, or credential appears in the diff.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
