---
title: "Security Report - 0000126-sdk-package"
summary: "Review of the package's contents and its build script."
---
# Security report - 0000126-sdk-package

Critical: 0 | High: 0 | Medium: 0 | Low: 1

## What the agent checked

- **Contents:** the public code and types only, and no test hook.
- **Publishing:** `private: true` stops a publish by mistake.
- **Dependencies:** one, `livekit-client`, with a fixed version. The build adds none.
- **Guide:** the client secret stays in the backend, and the ticket route takes the person from the checked token.

## Open

- None
