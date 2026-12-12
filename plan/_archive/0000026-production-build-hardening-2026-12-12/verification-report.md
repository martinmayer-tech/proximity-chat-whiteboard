---
title: "Verification Report - 0000026-production-build-hardening"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000026-production-build-hardening

## What ran

- Vitest for `canvas-web` in Node, in the working tree and in a clean clone. One test runs a production build.
- A real `sync-server`, the Vite dev server, and `vite preview` with a fresh production build, driven by Playwright in Chromium.
- A mutation run without `pixi.js/unsafe-eval`, and one without the dev guard.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 known origins | Unit run | verified | `test-req-001-csp-policy.test.ts:15` passes |
| REQ-001 | AC-2 fallbacks | Unit run | verified | `test-req-001-csp-policy.test.ts:29` passes |
| REQ-001 | AC-3 no unsafe sources | Unit run | verified | `test-req-001-csp-policy.test.ts:36` passes |
| REQ-002 | AC-1 board under the policy | Browser run | verified | `test-req-002-csp-board.spec.ts:15` passes. The built page holds the tag, adds a note, and reports no violation. Without the PixiJS eval swap, the canvas never appears |
| REQ-002 | AC-2 sync under the policy | Browser run | verified | `test-req-002-csp-board.spec.ts:28` passes. A note reaches the second built page with no violation |
| REQ-002 | AC-3 frame rule | Unit run | verified | `test-req-002-frame-rule.test.ts:5` passes. CI's compose smoke step also reads the header from the nginx image |
| REQ-003 | AC-1 bundle | Build run | verified | `test-req-003-bundle-hooks.test.ts:21` passes. It fails without the dev guard |
| REQ-003 | AC-2 built page | Browser run | verified | `test-req-003-no-test-hooks.spec.ts:11` passes |
| REQ-003 | AC-3 dev server | Browser run | verified | `test-req-003-no-test-hooks.spec.ts:18` passes, and the 25 earlier e2e tests still read both hooks |
| NFR-001 | No violations | Browser run | verified | As REQ-002 AC-1 and AC-2 |
| NFR-002 | No unsafe sources | Unit run | verified | As REQ-001 AC-3 |

The policy drops `data:` and `blob:` from `img-src` and `worker-src`, because the built page tests pass without them (deviation in the build log).
