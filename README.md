# Project GARIMA — Digital Health Research Platform

**Full Title:** Project GARIMA (Gamified Adolescent Role-play Intervention for Mental health Awareness): Development, Validation, and Pilot Testing of a Tech-Enabled Experiential Intervention for Mental Health Seeking & Navigation among Adolescents  
**ICMR Proposal ID:** `IIRPSG(AN)-I-2026-01-03113` (Submitted 16-Mar-2026, ICMR SMALL / ANVESHAN Extramural Grants — 2026)  
**Technical Baseline:** `GARIMA Tech Details.docx` v1.0 (Working Architecture Baseline, 6 August 2026)

> **Research & Prototype Notice:** This repository implements a full-stack **local prototype & sandbox** matching the proposal and technical architecture. All proposed 36-month activities, pilot targets (`N = 150`), and synthetic sandbox portal records are clearly distinguished from completed work (the published 2026 quasi-experimental pilot study, `N = 136`, *Asian Journal of Psychiatry*). **This platform does not independently diagnose or prescribe treatment.**

## Quick Start (Local Unified Server)

Prerequisites: **Node.js ≥ 22.13** (verified on Node `v24.19.0`). Python packages are **not** required for the web platform (`venv/` remains clean and untouched).

```bash
# 1. Install local project dependencies (no global installs)
npm install

# 2. Typecheck & build backend (NestJS) + frontend (React 19 + Vite + Astryx)
npm run typecheck
npm run build

# 3. Start the unified platform (API + OpenAPI docs + built SPA/PWA) on http://127.0.0.1:3001
npm start
```

Open:
- **Public Website (12 pages):** `http://127.0.0.1:3001/`
- **Platform Shell & 6 Role-Based Portals:** `http://127.0.0.1:3001/platform`
- **Live OpenAPI 3.1 Docs:** `http://127.0.0.1:3001/api/docs`
- **Raw OpenAPI JSON:** `http://127.0.0.1:3001/api/openapi.json`
- **Health & Metrics:** `http://127.0.0.1:3001/api/health` and `http://127.0.0.1:3001/api/metrics`

### Development Mode (Hot Reload)
Run in two terminals:
```bash
npm run dev:backend   # NestJS API on http://127.0.0.1:3001
npm run dev:frontend  # Vite dev server on http://127.0.0.1:5173 (proxies /api → 3001)
```

### Optional PostgreSQL + Row Level Security Parity
By default, the local backend uses Node 24's built-in `node:sqlite` (`backend/data/garima_sandbox.sqlite`) so everything runs immediately with zero external services. For PostgreSQL 16 with RLS:
```bash
docker compose up -d
```
Canonical PostgreSQL migrations live in [`backend/db/postgres/001_schema.sql`](backend/db/postgres/001_schema.sql) and [`backend/db/postgres/002_rls_policies.sql`](backend/db/postgres/002_rls_policies.sql).

## Synthetic Sandbox Demo Accounts

| Username | Password | Role | MFA Code | Scope |
| --- | --- | --- | --- | --- |
| `student_demo` | `GarimaStudent!2026` | `STUDENT` | — | Assigned UID `GRM-S1-001` only |
| `teacher_demo` | `GarimaTeacher!2026` | `TEACHER` | — | School 1 masked alerts only (no scores/notes) |
| `clinician_demo` | `GarimaClinician!2026` | `CLINICIAN` | `246810` | Assigned schools (1 & 2) full Red Flag review |
| `research_demo` | `GarimaResearch!2026` | `RESEARCH_ADMIN` | `246810` | School onboarding, UID generation, de-identified exports |
| `admin_demo` | `GarimaAdmin!2026` | `PLATFORM_ADMIN` | `246810` | Platform ops & audit trail (no default clinical access) |

> **Warning:** Sandbox credentials are intentionally documented strictly for local testing. Never reuse them in production; set `GARIMA_JWT_SECRET` and `GARIMA_MFA_CODE` via a managed secrets vault before any non-local deployment.

## Testing & Verification

```bash
npm run test:backend   # Scoring, MFA, teacher masking, sync idempotency, conflict quarantine, optimistic lock, exports
npm run test:crypto    # Web Crypto AES-256-GCM encryption/decryption & tamper rejection
npm run test:e2e       # Playwright E2E across all public pages, modals, contact form, RBAC, Next lock, mobile menu
npx astryx doctor      # Verify Astryx v0.7.36 config, CSS imports, and skill places
```

## Documentation Index
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Solution architecture, modular monolith boundaries, events, Appendix C confirmations
- [`docs/API.md`](docs/API.md) — REST/JSON endpoints, authorization matrix, error codes
- [`docs/SECURITY_AND_OFFLINE.md`](docs/SECURITY_AND_OFFLINE.md) — Defense-in-depth, AES-256-GCM IndexedDB, single-device rotation, clinical safety rules
- [`docs/SKILL_ORCHESTRATION.md`](docs/SKILL_ORCHESTRATION.md) — 12 Astryx agent skills under `.agents/skills/` and dependency execution order
