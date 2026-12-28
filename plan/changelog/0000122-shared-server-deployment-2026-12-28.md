# Changelog (0000122-shared-server-deployment, 28 Dec 2026)

**Feature:** Shared server deployment
**Version:** 0.86.0
**PR:** [#112](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/112)

## What changed

- `deploy/shared-server/` runs the proximity service and LiveKit beside another app on one server. It shares that app's Caddy, Keycloak, and coturn.
- `README.md` there takes an operator through the install, the checks, an update, and the removal.
- `event-storming.md` holds the exact edits for Event Storming, each with its reason and its undo.
- `setup-keycloak.sh` adds the audience and the backend's client to a running realm. A second run changes nothing.
- People on strict networks get their audio through the shared relay, over TLS.
- The new CI job `shared-server` runs these files beside a stub of the other app on each pull request.

## Why

The first server already runs Event Storming, and one server has one port 443 (ADR-0104).

## Before you use it

- Nothing changes for the whiteboard's own stack.
- Import `.github/rulesets/main.json` again, so that GitHub requires the new job.

## Deviations

- The plan had one relay setting. LiveKit also needs its private address in the offer, because coturn swaps its public address for a private one.
- coturn gained `--no-tcp-relay`. Without it, a person with relay access could reach LiveKit's admin port.
- Caddy hides the audio token in its log. A review found the token there while LiveKit was down.

## Validation results

- 1,392 unit tests and 59 browser tests passed in a clean clone.
- The `shared-server` job passed: 9 browser and relay tests against the production files in Docker.
- Without the relay rule, a relayed call carried no audio, as expected.
- The other stack kept its containers through a restart and a stop of this one.
- The security review found one medium and four low problems. The agent fixed the low ones, and backlog entry 0000125 holds the medium one.

## Skipped phases

None
