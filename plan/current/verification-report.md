---
title: "Verification Report - 0000127-app-owned-setup"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000127-app-owned-setup

## What ran

- The tests of the shared server guides, which read the Compose file, the code, and each guide.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 facts | verified | The hosts, the ports, and both time limits equal the Compose file and the code |
| REQ-001 | AC-2 linked | verified | The install guide links to the page |
| REQ-002 | AC-1 both ways | verified | The app's own script comes first, and setup-keycloak.sh is the other way |

## Not checked

- A real server, and a script of Event Storming, which this repository doesn't hold.
- A CNAME on a real domain. Caddy and browsers follow one as they follow an A record.
