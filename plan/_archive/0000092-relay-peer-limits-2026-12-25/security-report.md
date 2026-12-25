---
title: "Security Report - 0000092-relay-peer-limits"
summary: "Security review of the relay peer limits and the relay check."
---
# Security report - 0000092-relay-peer-limits

The agent reviewed the diff against `origin/main`. It found no critical or high finding.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| The relay forwarded to any peer address | `docker-compose.yml` | Positive | Fixed. `peer-limits.conf` denies each special-use range |
| TCP relay and multicast peers were on | `docker-compose.yml` | Positive | Fixed. Both are off |
| No allocation quota existed | `docker-compose.yml` | Positive | Fixed. A user and a total quota apply |
| With short-lived credentials, the user quota may count each minted name apart | `deploy/turn/peer-limits.conf` | Low | Accepted. `total-quota` still bounds the host |
| A checkout without the file would mount an empty folder, and the relay would start with no limits | `docker-compose.yml` | Low | Accepted. The file ships in the repo, and the CI relay check fails if limits stop working |
| CI opens 127.0.0.1 as a peer | `.github/workflows/app-ci.yml` | Low | Accepted. The CI relay listens on loopback only, and Compose opens no peer |

No credential appears in the diff. The relay check prints no credential.

## Risk register cross-check

- R-001 private relay address: mitigated by the quirks note.
- R-002 quota refusal: mitigated by the quota size.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. If the relay host's own address is private, add `allowed-peer-ip` for it.
