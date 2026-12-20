---
title: "Scope - Web and container hardening"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.69.0"
---
# Scope - Web and container hardening

**Feature:** 0000086-web-and-container-hardening
**Version:** 0.69.0

## In Scope

- A required sync URL for image builds.
- Digest pins, an unprivileged web image, and locked compose services.
- Dependabot and CI job timeouts.

## Out of Scope

- The Keycloak digest, because the proxy refuses `quay.io`.
- A header CSP for the whole policy.

## Deferred

- Nothing deferred.
