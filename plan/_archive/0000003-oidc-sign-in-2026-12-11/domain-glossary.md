---
title: "Domain Glossary - Sign-in"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.3.0"
---
# Domain Glossary - Sign-in

**Feature:** 0000003-oidc-sign-in
**Version:** 0.3.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Board | One shared infinite canvas, stored as one Yjs document | canvas | all |
| Realm | The Keycloak realm `whiteboard` that holds user accounts | none | deploy, canvas-web, sync-server |
| Access token | A JWT from the realm that names the user and the audience `sync-server` | token | canvas-web, sync-server |
| Connection user | The user id and name that `sync-server` keeps for one connection | user | sync-server |
| Auth-disabled mode | A `sync-server` run with `AUTH_DISABLED=true` that admits clients with no token | dev mode | sync-server |
| Signed-out page | The page state with no OIDC session, which offers sign-in | none | canvas-web |
