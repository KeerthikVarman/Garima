# Project GARIMA — Astryx Skill Orchestration & Dependency Map

All project skills live under `.agents/skills/` alongside the Astryx-managed `astryx-project` skill (`.agents/skills/astryx-project/SKILL.md` and `.claude/skills/astryx-project/SKILL.md`, untouched). No redundant `AGENTS.md` file is created (`astryx.config.mjs` sets `skills: { to: 'skills' }`).

## Skill Inventory (12 Total)

| Skill | Folder | Primary Stage(s) | Core Ownership |
| --- | --- | --- | --- |
| `astryx-project` | `.agents/skills/astryx-project/` | 2, 4–6 | Official Astryx v0.7.36 CLI, component lookup, CSS/theme workflow (managed by Astryx CLI) |
| `healthcare-research-domain` | `.agents/skills/healthcare-research-domain/` | 1, 3, 5, 8, 10 | ICMR proposal fidelity, instruments, ethics, non-diagnostic safety rules |
| `product-architecture` | `.agents/skills/product-architecture/` | 3 | System boundaries, modular monolith, 6 experiences, ADRs, traceability |
| `database-architecture` | `.agents/skills/database-architecture/` | 3, 7, 10 | PostgreSQL + RLS schema, identity vault, outbox, tenant projections, SQLite parity |
| `application-security` | `.agents/skills/application-security/` | 3, 6, 7, 9, 11 | RBAC/ABAC, token claims, encryption, audit trail, path/XSS/CSRF safety |
| `offline-pwa-engineering` | `.agents/skills/offline-pwa-engineering/` | 8, 9 | Service Worker, IndexedDB, Web Crypto AES-256-GCM, sync receipts, device wipe |
| `ui-ux-design` | `.agents/skills/ui-ux-design/` | 4, 5, 6 | Deep Navy/White/Teal tokens, WCAG AA, sensitive adolescent UX, visual hierarchy |
| `frontend-engineering` | `.agents/skills/frontend-engineering/` | 4–6, 8–10 | React 19 + TypeScript + Vite + Astryx public site & 6 role portals |
| `backend-engineering` | `.agents/skills/backend-engineering/` | 7–10 | NestJS modular monolith, OpenAPI, deterministic scoring, referrals, exports |
| `testing-qa` | `.agents/skills/testing-qa/` | 11 | Unit, integration, security isolation, offline, accessibility & Playwright E2E |
| `technical-documentation` | `.agents/skills/technical-documentation/` | 12 | README, architecture, API, security/offline runbooks |
| `agent-orchestration` | `.agents/skills/agent-orchestration/` | All | Stage gating, minimal overlap, dependency reuse, verification discipline |

## Execution Dependency Order

```text
Stage 1: Reference Inspection (PDF + DOCX + Repo)
   │
Stage 2: Astryx Skills Configuration & Validation
   │
Stage 3: healthcare-research-domain ──► product-architecture
                                            │
                        ┌───────────────────┼───────────────────┐
                        ▼                   ▼                   ▼
              database-architecture  application-security   ui-ux-design + astryx-project
                        │                   │                   │
                        └─────────► backend-engineering ◄───────┘
                                            │
                        ┌───────────────────┼───────────────────┐
                        ▼                   ▼                   ▼
              frontend-engineering  offline-pwa-engineering   (OpenAPI contracts)
                        │                   │
                        └─────────► testing-qa (Stage 11)
                                            │
                                            ▼
                                technical-documentation (Stage 12)
```
