---
name: agent-orchestration
description: "Coordinates specialized Astryx skills and execution stages for Project GARIMA with clear dependency order, minimal overlap, and strict verification gates."
---

# Agent Orchestration

## Skill Purpose
Sequence specialized skills and execution stages efficiently so Project GARIMA progresses cleanly from source inspection to verified full-stack delivery without duplicated work, conflicting edits, or skipped quality gates.

## Responsibilities
- Enforce the 12-stage execution order defined in the project mission.
- Select only the specialized skill(s) relevant to the current stage; avoid overlapping responsibilities.
- Gate progression between stages on real verification (typecheck, build, tests, Astryx doctor).
- Track completed work, remaining work, dependencies, and exact test results at each milestone.

## When to Activate
- Planning multi-stage implementation work.
- Coordinating parallel independent tasks (e.g., authoring backend tests while reviewing frontend accessibility).
- Resolving cross-domain dependencies between UI, API, DB, security, and clinical rules.

## Required Inputs
- User mission, authoritative reference documents, current repo state, and active Astryx skill catalog (`.agents/skills/`).

## Execution Workflow
1. Ground every task in Stage 1 findings (both reference documents + workspace inspection).
2. Load only the skills required for the active stage:
   - Domain & Architecture: `healthcare-research-domain` → `product-architecture` → `database-architecture`
   - Security & Offline Specs: `application-security` + `offline-pwa-engineering`
   - Design & Implementation: `ui-ux-design` + `astryx-project` → `frontend-engineering` & `backend-engineering`
   - Verification & Handover: `testing-qa` → `technical-documentation`
3. Batch independent file reads/writes in parallel; avoid concurrent edits to the same file.
4. Keep dependencies project-local (`node_modules/` and `venv/` only when Python is needed); reuse installed packages.
5. Do not advance past failing builds, failing security checks, or unverified features.

## Expected Outputs
- Ordered execution checklists, clean handoffs between stages, and accurate milestone status reports.

## Quality Standards
- Minimal wasted tool calls, zero duplicated dependencies, zero unverified claims.
- Preserves existing Astryx-managed files (`.agents/skills/astryx-project/SKILL.md` untouched).

## Dependencies
- Governs coordination across all 11 specialized GARIMA skills plus `astryx-project`.

## Restrictions
- Do not invoke unrelated skills or download unnecessary external packages.
- Do not overwrite Astryx-managed skill blocks without explicit reason.
- Do not create redundant `AGENTS.md` files.
