---
title: "Security Report - 0000087-unit-test-gaps"
summary: "Security review of the startup extraction and new unit tests."
---
# Security report - 0000087-unit-test-gaps

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| The startup extraction could change auth precedence | `src/sync-server/src/startup.ts` | Low | Mitigated. A line-by-line review found the same logic. `AUTH_DISABLED` still needs the exact string `true`, and a missing issuer still throws |
| The origin parse could widen the allowlist | `allowedOriginsFrom` | Low | Mitigated. Blank entries drop, and a test covers blanks and the unset case |
| The TURN secret could reach the log | `main.ts` | Low | Mitigated. The log shows only on or off |
| The entry-point check skips a wrapped import | `src/agent-mcp/src/main.ts` `isEntryPoint` | Low | Accepted. `node src/main.ts` works, and the MCP config uses that form |
| Agent startup errors could leak the token | `run` | Low | Mitigated. Config errors carry fixed text, and other errors log only "failed to start" |

No credential appears in the diff. The new tests use fake tokens only.

## Risk register cross-check

- R-001 the startup move changes order: mitigated. The review confirmed the same order, and the clean clone e2e run starts the stack.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. Raise the `canvas-web` floor as the PixiJS paths gain tests.
