---
name: technical-documentation
description: "Authors accurate, maintainable architecture docs, API references, security/offline runbooks, deployment guides, and transparent status reports for Project GARIMA."
---

# Technical Documentation

## Skill Purpose
Keep all project documentation clear, truthful, reproducible, and aligned with the actual implemented codebase as well as the authoritative ICMR proposal and technical baseline.

## Responsibilities
- Maintain `README.md` with exact local setup, build, test, and run commands.
- Maintain `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/SECURITY_AND_OFFLINE.md`, and `docs/SKILL_ORCHESTRATION.md`.
- Ensure OpenAPI endpoints match actual controller routes and schemas.
- Clearly distinguish completed software features, local sandbox demo fixtures, and proposed clinical research activities.

## When to Activate
- Finishing major architectural milestones or updating APIs, schemas, env vars, or run commands.
- Recording new ADRs, security assumptions, or deployment instructions.

## Required Inputs
- Authoritative reference documents, live codebase structure, package scripts, and actual test outputs.

## Execution Workflow
1. Audit every command, file path, port, env variable, and demo account listed in docs against the repository.
2. Document PostgreSQL production migration path alongside the zero-dependency local `node:sqlite` mode.
3. Explicitly note open confirmation items from Appendix C and any proposal discrepancies (e.g., 45 vs 60 min weekly cap phrasing).
4. Include links to relative repo files and live `/api/docs` OpenAPI endpoint.

## Expected Outputs
- Up-to-date, concise, actionable Markdown documentation under repo root and `docs/`.

## Quality Standards
- Every documented command must run as written.
- Clear distinction between "prototype/sandbox software ready" and "clinically approved for human-subjects trial deployment."

## Dependencies
- Synthesizes verified outputs from all engineering, domain, and QA skills.

## Restrictions
- Do not create unnecessary `AGENTS.md` files (project uses `.agents/skills/`).
- Do not fabricate metrics, approvals, hosting costs, or deployment URLs.
