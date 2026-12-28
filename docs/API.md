# Project GARIMA — API Reference

All endpoints live under `/api`. Full machine-readable OpenAPI 3.1 schema is served at `GET /api/openapi.json` and browsable offline at `GET /api/docs`.

## Public Endpoints
- `GET /api/health` — Service & storage readiness check.
- `GET /api/metrics` — OpenTelemetry-compatible JSON counters.
- `GET /api/openapi.json` — OpenAPI 3.1 specification.
- `GET /api/docs` — Offline HTML API reference explorer.
- `GET /api/resources/proposal-pdf` — Downloads `PROJECT GARIMA PROPOSAL Ver 1.0 ICMR.pdf`.
- `GET /api/resources/tech-details-docx` — Downloads `GARIMA Tech Details.docx`.
- `POST /api/contact` — Validates (`zod`) and persists institutional contact inquiry.

## Authentication
- `POST /api/auth/login` — Verifies `scrypt` password hash; issues short-lived HS256 JWT or MFA challenge ticket.
- `POST /api/auth/mfa/verify` — Completes MFA challenge (`246810` in local sandbox) for privileged roles.
- `GET /api/auth/me` — Returns verified caller claims.

## Role-Scoped Domain Endpoints (Bearer Token Required)
- `GET /api/courses` (`TEACHER`, `CLINICIAN`, `RESEARCH_ADMIN`)
- `POST /api/courses` (`CLINICIAN`)
- `GET /api/teacher/projection` (`TEACHER` — strictly masked; no scores/item responses/notes)
- `POST /api/teacher/delivery-logs` (`TEACHER`)
- `POST /api/teacher/red-flags/:id/initiate-follow-up` (`TEACHER` — own school only)
- `GET /api/assessments/packages` (`STUDENT`, `TEACHER`, `CLINICIAN`, `RESEARCH_ADMIN`)
- `POST /api/sync/batches` (`STUDENT`, `TEACHER`, `CLINICIAN`, `RESEARCH_ADMIN` — idempotent + conflict quarantine)
- `GET /api/sync/receipts` (authenticated; scoped to own UID for students)
- `GET /api/clinician/cases` (`CLINICIAN` — assigned schools only; full score & item responses)
- `POST /api/clinician/red-flags/:id/actions` (`CLINICIAN` — optimistic lock via `expectedVersion`; returns `409 Conflict` if stale)
- `GET /api/admin/overview` (`RESEARCH_ADMIN`, `PLATFORM_ADMIN` — no clinical notes/scores)
- `POST /api/admin/schools` (`RESEARCH_ADMIN`, `PLATFORM_ADMIN`)
- `POST /api/admin/students` (`RESEARCH_ADMIN` — creates UID + separately encrypted vault record)
- `GET /api/admin/audit-events` (`RESEARCH_ADMIN`, `PLATFORM_ADMIN`)
- `GET /api/reports/summary` (`RESEARCH_ADMIN`)
- `GET /api/reports/export?format=csv|json` (`RESEARCH_ADMIN` — de-identified `research_projection`)
