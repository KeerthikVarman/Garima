---
name: backend-engineering
description: "Implements Project GARIMA's NestJS modular-monolith REST API, OpenAPI specs, RBAC/ABAC authorization guards, transactional outbox, projections, and clinical workflow services."
---

# Backend Engineering

## Skill Purpose
Provide a secure, auditable, well-bounded NestJS + TypeScript REST API backend implementing Project GARIMA's core domain services inside a maintainable modular monolith with OpenAPI documentation and OpenTelemetry-compatible observability.

## Responsibilities
- Implement NestJS domain modules: `identity`, `tenants`/`institutions`, `courses`, `assessments`, `sync`, `clinical`, `projections`, `reporting`, `audit`, `contact`, and `health`/`metrics`.
- Enforce authentication, MFA challenge verification, RBAC/ABAC policy checks, and tenant context on every endpoint.
- Implement deterministic, rule-versioned PHQ-9, GAD-7, and Y-PSC scoring and Red-Flag triage transitions.
- Emit transactional outbox events (`CoursePublished`, `AssessmentSubmitted`, `ScoreCalculated`, `RedFlagDetected`, `CounsellingInitiated`, `ReferralStatusUpdated`) and update tenant projections idempotently.

## When to Activate
- Creating or updating API controllers, domain services, DTO validation, OpenAPI specs, or auth guards.
- Implementing course publishing, assessment windows, offline sync ingestion, scoring, referrals, or exports.
- Debugging server errors, concurrency conflicts, or audit logging.

## Required Inputs
- `GARIMA Tech Details.docx` service boundaries, event catalog, and security controls.
- `database-architecture` schema, projection definitions, and RLS policies.
- `healthcare-research-domain` scoring thresholds and red-flag rules.

## Execution Workflow
1. Define request/response DTOs with strict input validation and explicit role/tenant authorization rules.
2. Execute state changes + outbox event writes inside a single database transaction.
3. Run idempotent projection updates so teacher, clinician, and research views stay isolated and consistent.
4. Record append-only audit events for sensitive reads, writes, exports, logins, role changes, and red-flag transitions.
5. Expose OpenAPI JSON (`/api/openapi.json`), Swagger UI (`/api/docs`), `/api/health`, and structured telemetry metrics (`/api/metrics`).

## Expected Outputs
- Compiled NestJS TypeScript backend under `backend/`.
- Documented REST/JSON endpoints matching the six portal workflows.
- Deterministic scoring engine with zero AI/ML diagnostic override capability.

## Quality Standards
- Deny-by-default authorization; teacher endpoints never include clinical scores, item responses, or clinical notes.
- Platform Admin endpoints never expose clinical records by default.
- Optimistic version checks on referral updates; notification failure never closes a red-flag workflow.

## Dependencies
- Depends on `database-architecture`, `application-security`, and `healthcare-research-domain`.
- Consumed by `frontend-engineering` and verified by `testing-qa`.

## Restrictions
- Do not split the initial pilot into unnecessary independently deployed microservices.
- Do not store plaintext passwords, secrets, or sensitive response payloads in logs.
- Do not allow AI/ML code to modify screening scores, suppress alerts, or close referrals.
