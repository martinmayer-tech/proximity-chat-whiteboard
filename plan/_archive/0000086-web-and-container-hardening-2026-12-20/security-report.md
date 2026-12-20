---
title: "Security Report - 0000086-web-and-container-hardening"
summary: "Security review of the locked images and dependency watch."
---
# Security report - 0000086-web-and-container-hardening

An independent subagent reviewed the diff against `origin/main`. It found nothing that would break the compose job or ship broken.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| The Dockerfile comment still described an optional sync URL | `src/canvas-web/Dockerfile` | Low | Fixed. The comment names the required value |
| `USER 101` repeats the base image default | `src/canvas-web/Dockerfile` | Low | Accepted. It states the user in the file that a reader checks |
| Keycloak floats on its tag | `docker-compose.yml` | Low | Accepted. This host can't read `quay.io`. Dependabot proposes a pin |
| The web image ran as root | `src/canvas-web/Dockerfile` | Positive | Fixed. nginx runs as user 101 |
| App containers held default capabilities and a writable root | `docker-compose.yml` | Positive | Fixed. Read-only, no capabilities, no privilege gain |
| Image builds could ship a wildcard `connect-src` | `src/canvas-web/Dockerfile` | Positive | Fixed. The build needs a sync URL |

No credential appears in the diff.

## Risk register cross-check

- R-001 stale pins: mitigated by Dependabot.
- R-002 read-only breakage: mitigated. The review traced every write path to `/tmp`, and the compose job runs the stack.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. Merge the first Dependabot PR that pins Keycloak.
