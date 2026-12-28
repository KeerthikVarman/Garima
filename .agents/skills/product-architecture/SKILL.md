---
name: product-architecture
description: "Defines end-to-end solution architecture, system boundaries, ADRs, and requirements traceability for Project GARIMA using the ICMR proposal and Tech Details baseline."
---

# Product Architecture

## Skill Purpose
Translate Project GARIMA's ICMR research proposal (`IIRPSG(AN)-I-2026-01-03113`) and Technical Architecture baseline (`GARIMA Tech Details.docx` v1.0) into coherent system boundaries, module responsibilities, data flows, and Architecture Decision Records (ADRs) without premature over-engineering.

## Responsibilities
- Maintain alignment between research protocol goals and platform architecture.
- Define the six application experiences (Platform Shell, Clinician Portal, Teacher Portal, Student Assessment PWA, Admin/School Onboarding, Proxy Entry & Reports/Analytics).
- Preserve clear modular-monolith service boundaries matching the 13 logical domain services so future extraction remains straightforward.
- Document architectural decisions, trade-offs, and items awaiting formal stakeholder confirmation (Appendix C).

## When to Activate
- Starting a new phase, major module, or cross-cutting workflow.
- Evaluating whether to split a service, add a datastore, or introduce a new external integration.
- Reviewing requirements traceability across roles, portals, and backend domains.

## Required Inputs
- `PROJECT GARIMA PROPOSAL Ver 1.0 ICMR.pdf`
- `GARIMA Tech Details.docx`
- Existing repository structure, `package.json`, `astryx.config.mjs`, and prior ADRs.

## Execution Workflow
1. Verify all functional and non-functional requirements against the two authoritative source documents.
2. Map each requirement to an owning frontend experience, backend domain module, and canonical data domain.
3. Confirm tenant isolation, privacy boundaries, and offline requirements before approving API contracts.
4. Record decisions, rationale, alternatives rejected, and open confirmations in `docs/ARCHITECTURE.md`.
5. Hand off well-scoped contracts to frontend, backend, database, and security skills.

## Expected Outputs
- Updated `docs/ARCHITECTURE.md` with logical context, service ownership, event catalog, and deployment roadmap.
- Clear requirements traceability matrix separating implemented pilot scope from future phases.
- Open decisions list aligned with Appendix C of the technical baseline.

## Quality Standards
- No invented clinical partnerships, hosting commitments, or completed milestones.
- Modular monolith during pilot with clean domain boundaries; no unnecessary distributed microservices.
- Every architectural diagram accurately matches implemented modules and future evolution stages.

## Dependencies
- Depends on `healthcare-research-domain` for clinical safety and protocol constraints.
- Feeds `frontend-engineering`, `backend-engineering`, `database-architecture`, and `application-security`.

## Restrictions
- Do not introduce unapproved AI/ML diagnosis or clinical scoring automation.
- Do not replace the canonical operational database with an analytical data lake.
- Do not add unneeded cloud/vendor lock-in or duplicate frameworks.
