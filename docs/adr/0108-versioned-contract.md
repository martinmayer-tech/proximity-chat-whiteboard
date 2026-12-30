---
title: "ADR 0108: Versioned contract"
summary: "One folder holds what apps can count on, and CI refuses a breaking change without a new major version."
status: "accepted"
component: "proximity-server"
version: "0.89.0"
---
# ADR-0108 - Versioned contract

**Feature:** 0000128-versioned-contract
**Decided by:** human
**Date:** 2026-12-30T15:00:00Z

## Context

Event Storming, in another repository, pins a commit of this one. Its developers could not tell whether a newer commit breaks their app. The product version says nothing about that, because it also grows with changes to the whiteboard.

## Decision

- `contract/` holds the routes, the frames, the limits, the guarantees, and the types of the SDK. One version covers all of them.
- Tests compare the running service and the SDK with the folder.
- CI compares each pull request with the base branch. A removal needs a new major version, and an addition a minor one. The check calls a change that it doesn't know breaking.
- The service names the version in `/api/v1/me` and in `welcome`. The SDK refuses another major version with `contract-mismatch`.
- After a major change, the service supports the old major version until every app has moved.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Use the product version | One number | It grows with every change to the whiteboard | It can't tell an app what broke |
| Buy or install a comparison tool for OpenAPI | Less code here | It covers neither the frames, nor the limits, nor the SDK | Most of the contract lies outside OpenAPI |
| Publish the SDK to a registry first | Normal version ranges | It needs an account and a release process | The human chose the contract first |

## Consequences

**Positive:** an app reads one number to learn whether an update breaks it.

**Negative:** each change to the API also changes a file in `contract/`.

**Risks:** the check can't judge the words of a guarantee, so a person must.
