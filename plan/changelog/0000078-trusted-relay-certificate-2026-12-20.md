# Changelog (0000078-trusted-relay-certificate, 20 DEC 2026)

**Feature:** Trusted relay certificate
**Version:** 0.63.0
**PR:** [#71](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/71). The north-star skill sets the link in its post-merge commit

## What changed

- `src/canvas-web/scripts/test-relay-certs.sh` makes a one-day test CA, signs the relay certificate for 127.0.0.1, deletes the CA key, and trusts the CA in the NSS store.
- The `e2e` job runs the script in place of the self-signed step.
- The TLS relay run launches Chromium without `--ignore-certificate-errors`.

## Why

The TLS run skipped the certificate check, so it proved no chain (ADR-0076, ADR-0079).

## Deviations

None.

## Validation results

- 386 unit tests and 53 e2e tests pass in a clean clone.
- A local TLS relay run passed with the CA trusted and failed without it.

## Skipped phases

None
