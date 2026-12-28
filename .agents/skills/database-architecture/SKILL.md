---
name: database-architecture
description: "Designs GARIMA's canonical PostgreSQL operational schema, Row Level Security (RLS) policies, separate identity vault, transactional outbox, tenant projections, and local SQLite parity adapter."
---

# Database Architecture

## Skill Purpose
Architect a reliable, privacy-preserving relational data model separating canonical operational writes, sensitive student identity mapping, tenant-specific read projections, append-only audit logs, and future analytical exports.

## Responsibilities
- Maintain canonical PostgreSQL DDL migrations (`backend/db/postgres/001_schema.sql`, `002_rls_policies.sql`) covering all 14 domains.
- Keep `student_identity_vault` separated from analytical and routine operational queries.
- Design `school_projection`, `clinician_projection`, and `research_projection` tables derived exclusively via `outbox_events`.
- Maintain strict schema parity in the built-in local `node:sqlite` runtime adapter so local execution and tests work out-of-the-box without requiring an external PostgreSQL daemon.

## When to Activate
- Adding or modifying tables, indexes, constraints, RLS policies, projections, migrations, or seed scripts.
- Reviewing data isolation, idempotency constraints, optimistic locking (`version` column), or retention workflows.

## Required Inputs
- `GARIMA Tech Details.docx` Sections 8, 9, 10, and Appendix B.
- `PROJECT GARIMA PROPOSAL Ver 1.0 ICMR.pdf` DMP retention rules (5-yr anonymized retention; Master Key destruction 6 months post-final follow-up).

## Execution Workflow
1. Model each domain with globally unique IDs, explicit `tenant_id`, timestamps, and optimistic concurrency `version` columns where concurrent edits occur.
2. Add unique constraints preventing duplicate submissions (`idempotency_key`) and duplicate active processing.
3. Author PostgreSQL Row Level Security policies setting `app.tenant_id`, `app.user_role`, and `app.user_id` per transaction.
4. Keep seed data deterministic, idempotent, and explicitly tagged as synthetic prototype fixtures.
5. Verify migrations, constraints, foreign keys, and projection rebuild logic via automated database tests.

## Expected Outputs
- PostgreSQL SQL migrations + RLS policy scripts + `docker-compose.yml` for production parity.
- Local embedded `node:sqlite` schema & seed adapter under `backend/src/database/`.
- Clear documentation of canonical write vs projection vs analytical data-lake zones (Bronze/Silver/Gold).

## Quality Standards
- Zero teacher-accessible projection columns containing PHQ-9/GAD-7/Y-PSC scores, item answers, or clinical notes.
- Zero routine analytical exports containing student names, admission numbers, or contact info.
- Partition-ready tenant keys (`tenant_id`, `district_id`, `school_id`) without premature sharding.

## Dependencies
- Supports `backend-engineering`, `application-security`, and `testing-qa`.

## Restrictions
- Do not shard by `clinician_id`.
- Do not allow direct client writes to projection tables.
- Do not delete or overwrite append-only `audit_events` or referral status history records.
