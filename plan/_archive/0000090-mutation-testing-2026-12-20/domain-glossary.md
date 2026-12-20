---
title: "Domain Glossary - Mutation testing"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.65.0"
---
# Domain Glossary - Mutation testing

**Feature:** 0000090-mutation-testing
**Version:** 0.65.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Mutant | A copy of the code with one small fault, such as a flipped comparison | mutation | REQ-001 |
| Mutation score | The share of mutants that tests kill or time out, out of all valid mutants | score | REQ-001, REQ-002 |
| Survivor | A mutant that every test still passes | surviving mutant | REQ-002 |
| Break threshold | The score below which Stryker exits non-zero | floor | REQ-001 |
