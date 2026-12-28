---
name: application-security
description: "Designs and verifies defense-in-depth security across authentication, RBAC/ABAC, PostgreSQL RLS, encryption, audit logging, session hygiene, and safe API practices."
---

# Application Security

## Skill Purpose
Protect adolescent mental health records and institutional research integrity through defense-in-depth controls spanning identity, authorization, cryptography, offline storage hygiene, auditability, and vulnerability prevention.

## Responsibilities
- Enforce signed short-lived access tokens with `user_id`, `role`, `tenant_id`, `school_id`, `clinical_team_id`, and `access_scope`.
- Verify RBAC/ABAC checks in backend guards AND Row Level Security policies in PostgreSQL schema definitions.
- Protect password storage (`scrypt` + per-user random salt + timing-safe comparison) and MFA challenge flow for privileged roles.
- Enforce XSS/CSRF/injection defenses, strict input validation, security headers, rate limiting, and append-only audit logs.

## When to Activate
- Implementing auth, guards, projections, exports, offline encryption, or database policies.
- Adding new API routes, file downloads, or contact/feedback forms.
- Executing security reviews and isolation tests prior to release.

## Required Inputs
- `GARIMA Tech Details.docx` Sections 9, 11, 12, and 15.
- `backend-engineering` endpoint inventory and `database-architecture` schema.

## Execution Workflow
1. Threat-model each role boundary (Student ↔ Student, Teacher ↔ Clinical, School ↔ School, Platform Admin ↔ Clinical, Tech Team ↔ Red Flag PHI).
2. Confirm every endpoint fails closed (HTTP 401/403) when identity, tenant, or scope claims are missing or mismatched.
3. Verify download endpoints allowlist specific reference files to prevent path traversal.
4. Confirm offline payloads use Web Crypto AES-256-GCM in IndexedDB and wipe keys/data after server acknowledgement and on single-device rotation.
5. Verify audit logs capture sensitive reads, exports, role changes, failed logins, and red-flag transitions.

## Expected Outputs
- Hardened auth guards, security headers middleware, and safe download handlers.
- Automated security isolation tests covering teacher masking, cross-tenant denial, and admin PHI denial.
- Documented security posture in `docs/SECURITY_AND_OFFLINE.md`.

## Quality Standards
- Zero hardcoded production secrets or unencrypted sensitive data in `localStorage`.
- Zero silent swallowing of authentication, authorization, or notification failures.
- Explicit warnings labeling local prototype demo accounts as non-production sandbox fixtures.

## Dependencies
- Coordinates with `backend-engineering`, `database-architecture`, `offline-pwa-engineering`, and `testing-qa`.

## Restrictions
- Never weaken RBAC/ABAC or bypass tenant filters for convenience.
- Never allow technical administrators default access to clinical item responses or notes.
- Never commit `.env` secrets, private keys, or live participant data.
