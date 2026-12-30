# Changelog (0000128-versioned-contract, 30 Dec 2026)

**Feature:** Versioned contract
**Version:** 0.89.0
**Contract:** 1.0.0
**PR:** pending

## What changed

- `contract/` is new. It holds the routes, frames, limits, guarantees, and SDK types that an app can count on. `openapi.yaml` moved there from `src/proximity-server/docs/`.
- `GET /api/v1/me` and the `welcome` frame name the contract version.
- The SDK exports `CONTRACT_VERSION`, and its package file holds `proximityContract`.
- The SDK ends a join or a visit with the new code `contract-mismatch` when the service speaks another major version.
- CI refuses a breaking change without a new major version.

## Before you update an app

Nothing breaks. An SDK from before 0.89.0 works with this service, and this SDK works with a service from before 0.89.0. If your app maps error codes to texts, add `contract-mismatch`.

## Why

An app in another repository could not tell whether an update breaks it (ADR-0108).
