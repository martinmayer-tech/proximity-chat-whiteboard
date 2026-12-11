# Operational Model - Shared infinite canvas

**Feature:** 0000001-shared-canvas-skeleton
**Version:** 0.1.0

## Component Ownership

| Component | Owner (team/role) | On-call Rotation | Escalation Path |
|-----------|------------------|-----------------|-----------------|
| sync-server | the agent | none, local stack only | the human |
| canvas-web | the agent | none, local stack only | the human |

## Runbook Triggers

| Trigger | Condition | Action | Automated? |
|---------|-----------|--------|-----------|
| Health check fails | `GET /healthz` fails 3 times in 15 s | Compose restarts `sync-server` | yes |
| Client disconnects | Provider status leaves `connected` | The page shows the banner and the provider retries with backoff | yes |

## Alerting Thresholds

| Alert | Metric | Warning Threshold | Critical Threshold | Channel |
|-------|--------|-------------------|-------------------|---------|
| None | Local stack has no alerting | - | - | - |

## Deployment Model

| Component | Strategy | Rollback Plan | Health Check |
|-----------|----------|--------------|-------------|
| sync-server | Compose recreate | Check out the prior commit and run `docker compose up --build` | `GET /healthz` |
| canvas-web | Compose recreate | Same as above | HTTP 200 on `/` |

## Backup and Recovery

| Data Store | Backup Frequency | Retention | Recovery Time Objective | Recovery Point Objective |
|-----------|-----------------|-----------|------------------------|------------------------|
| Board documents in memory | none until 0000002 | none | not applicable | loss on restart |
