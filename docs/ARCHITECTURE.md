# Project GARIMA — Solution Architecture Baseline

- **Project Title:** Project GARIMA (Gamified Adolescent Role-play Intervention for Mental health Awareness): Development, Validation, and Pilot Testing of a Tech-Enabled Experiential Intervention for Mental Health Seeking & Navigation among Adolescents
- **ICMR Proposal ID:** `IIRPSG(AN)-I-2026-01-03113` (Submitted 16-Mar-2026, ICMR SMALL / ANVESHAN Extramural Grants — 2026)
- **Technical Baseline:** `GARIMA Tech Details.docx` v1.0 (Working Architecture Baseline, 6 August 2026)
- **Status Notice:** This repository implements a local full-stack research platform **prototype & sandbox**. Clinical deployment requires multi-site ethics approval, institutional security review, and resolution of Appendix C confirmations below.

## 1. Architecture Style (Pragmatic Modular Monolith)

Per `GARIMA Tech Details.docx`, the pilot platform preserves clear **logical microservice boundaries** while running inside a single deployable **NestJS modular monolith** backed by a canonical relational database. This avoids premature distributed-systems overhead while keeping future extraction straightforward.

## 2. Six Application Experiences (React 19 + TypeScript + Astryx)

| Experience | Route | Primary Users | Core Capabilities |
| --- | --- | --- | --- |
| Platform Shell | `/platform`, `/platform/login` | All authenticated users | Auth hand-off, MFA challenge (privileged roles), tenant/role routing, session timeout, shared Astryx design tokens, clean logout |
| Clinician Portal | `/platform/clinician` | Clinicians (JIPMER, DMHP, SMVMCH clinical) | Course authoring & versioned publish, assessment configuration, red-flag clinical dashboard (`clinician_projection`), assigned case review, referral & counselling logs |
| Teacher Portal | `/platform/teacher` | School teachers / facilitators | Assigned training courses, class roster, attendance, module delivery tracking, **masked** red-flag alerts (no scores/responses/notes), follow-up initiation |
| Student Assessment PWA | `/platform/student` | Enrolled students (supervised) | One question per screen, hard `Next` lock, 10-min assessment window indicator, pause nudge, offline encrypted IndexedDB (AES-256-GCM), idempotent sync queue, single-device wipe |
| Admin / School Onboarding | `/platform/admin` | Research Admin (PI team) & Platform Admin | Tenant/school setup, class/section setup, random student UID generation, assignments, assessment scheduling, audit log viewer (Platform Admin has no default clinical access) |
| Proxy Entry & Reports | `/platform/proxy`, `/platform/reports` | Assistants / Teachers / PI team | Same-day triage mini-form, paper-form manual entry (`paper_manual_entry`), completion analytics, collection-mode breakdown, de-identified CSV/JSON exports |

## 3. Canonical Service Boundaries (`backend/src/modules/`)

1. `identity` — Users, credentials (`scrypt`), MFA challenge verification, short-lived signed access tokens (`user_id`, `role`, `tenant_id`, `school_id`, `clinical_team_id`, `access_scope`), RBAC/ABAC guards.
2. `institutions` — Tenants, schools, classes, sections, student UID generation, separately protected `student_identity_vault`, teacher/clinician assignments.
3. `courses` — Versioned course & module authoring, publishing to selected schools, teacher delivery & attendance logs.
4. `assessments` — Instrument templates (PHQ-9, GAD-7, Y-PSC, RIBS, MAKS, CAMI, GHSQ, SUS), scoring-rule versions, temporal windows (Baseline, 3-month, 6-month), attempts, responses, required-field validation.
5. `sync` — Encrypted batch ingestion, idempotency deduplication, duplicate UID/timepoint & collection-mode conflict quarantine, server `sync_receipts`.
6. `clinical` — Deterministic rule-versioned scoring & red-flag evaluation (no AI diagnosis/override), referral lifecycle with optimistic locking (`version`), counselling action logs, non-silent notification failure persistence.
7. `projections` — Idempotent outbox event relay updating `school_projection`, `clinician_projection`, and `research_projection`.
8. `reporting` — Aggregate research monitoring and de-identified CSV/JSON exports (excluding names, contact info, and clinical notes).
9. `audit` — Append-only audit events for logins, sensitive reads, writes, exports, syncs, red-flag changes, and role mutations.
10. `contact` — Validated institutional contact inquiry capture (persistent storage).
11. `health` — `/api/health`, `/api/metrics` (OpenTelemetry-compatible counters/gauges), structured JSON logging.

## 4. Transactional Outbox & Core Events

Every canonical state mutation and corresponding `outbox_events` insert execute in one transaction:

- `CoursePublished` → `school_projection`, notifications, audit
- `ModuleDelivered` → `school_projection`, `research_projection`, audit
- `AssessmentPublished` → eligibility/package builder, notifications, audit
- `AssessmentSubmitted` → scoring & red-flag evaluation, `research_projection`, audit
- `ScoreCalculated` → `clinician_projection`, `research_projection`
- `RedFlagDetected` → masked `school_projection`, full `clinician_projection`, notifications, audit
- `CounsellingInitiated` → `clinician_projection`, masked `school_projection` status, audit
- `ReferralStatusUpdated` → `clinician_projection`, limited `school_projection`, `research_projection`, audit

## 5. Database Strategy (PostgreSQL + RLS & Local Parity)

- **Production target:** Managed PostgreSQL with Row Level Security (`backend/db/postgres/001_schema.sql`, `002_rls_policies.sql`) and `docker-compose.yml`. Separate KMS encryption keys recommended for `student_identity_vault` and backups.
- **Local runtime parity:** Node 24 built-in `node:sqlite` (`DatabaseSync`) automatically runs the same relational schema, unique idempotency constraints, optimistic version columns, transactional outbox, and projection isolation out-of-the-box when `DATABASE_URL` is not set.
- **Analytical Data Lake (Future Phase E):** Encrypted object storage separated into Bronze (Raw), Silver (Standardized/de-identified), and Gold (Research-ready) zones — never used for live clinical transactions.

## 6. Key Architecture Decisions & Confirmations Needed (Appendix C)

The following items from `GARIMA Tech Details.docx` Appendix C require formal institutional sign-off before Phase III clinical deployment:

1. Final cloud provider and India data-residency region (future NIC handover per proposal).
2. Single shared clinical organization vs. separate clinical tenants per hospital team.
3. Exact supervised student login method and credential rotation policy.
4. Minimum browser/OS baseline for older school lab desktops.
5. Approved media formats and offline video caching policy (proposal notes YouTube links to minimize device RAM).
6. Red-flag notification channels (in-app/email/SMS), response SLA, and escalation ownership.
7. Identity mapping custodian, retention/destruction execution (6 months post-final follow-up), and backup purging.
8. Clinical content approval/digital signature workflow (`I-CVI ≥ 0.78`).
9. Multi-AZ high availability requirement during pilot.
10. Future AI/knowledge-graph governance scope (strictly prohibited from diagnosing, changing scores, suppressing alerts, or closing referrals).

## 7. Proposal Items Flagged for Clarification

- **Weekly Screen-Time Lock:** Proposal page 7 states **60 minutes per week**, while pages 8, 11–13, 15, 17, and 28 specify **45 minutes per week** (four weekly 45-minute sessions, fitting inside 45–60 minute Value Education/PT periods) with a **10-minute assessment window**. The prototype enforces configurable limits defaulting to 45 min/week session cap and 10-min assessment window.
- **Investigator Name Variants:** Official ICMR roster (p. 25) and CV (p. 34) list **Dr. Ragul Ganesh** (spelled "Dr. Rahul Ganesh" on p. 24), **Dr. Vasanth Kulothungan** (Dr. Vasanth K), **Dr. Perarul Sivakumar** (Dr. Perarul S), **Dr. Barath Ramanathan** (Dr. Barath R), **Dr. Souganyadevi alias Mahalakshmi** (Dr. Souganya V), and **Mrs. Rajasundari T / Thangadurai**. Both formal and short forms are shown accurately where relevant.
