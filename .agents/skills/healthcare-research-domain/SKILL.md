---
name: healthcare-research-domain
description: "Guards clinical fidelity, ICMR proposal accuracy, psychometric instrument definitions, Empathy-Attitude-Action pedagogy, and adolescent safety protocols for Project GARIMA."
---

# Healthcare Research Domain

## Skill Purpose
Ensure every page, workflow, validation rule, and data export faithfully represents the scientific, clinical, and ethical protocol defined in Project GARIMA's ICMR proposal (`IIRPSG(AN)-I-2026-01-03113`).

## Responsibilities
- Verify exact wording for project title, proposal ID, grant call, submission date, investigators, institutions, budget, and milestones.
- Maintain accurate definitions of PHQ-9, GAD-7, Y-PSC, RIBS, MAKS, CAMI, GHSQ, SUS, I-CVI, and OSAR.
- Clearly distinguish **screening**, **research measurement**, and **clinical diagnosis**.
- Ensure the Red Flag pathway sequence and ethical safeguards (dual consent/assent, Peer-Buddy, 45–60 min/week lock, 10-min window, I-CVI ≥ 0.78) remain accurately represented.

## When to Activate
- Writing medical research copy, investigator bios, module pages, timeline entries, or ethics statements.
- Configuring assessment instrument metadata, scoring-rule versions, or red-flag escalation messaging.
- Reviewing dashboards/exports to confirm no synthetic data is misrepresented as real trial results.

## Required Inputs
- `PROJECT GARIMA PROPOSAL Ver 1.0 ICMR.pdf` (all 35 pages).
- `GARIMA Tech Details.docx` clinical safety sections.

## Execution Workflow
1. Cross-check every factual claim, statistic, citation, and investigator role against the proposal text.
2. Separate **completed prior foundation** (Asian J Psychiatry 2026 pilot, `N=136`) from **proposed 36-month activities** (`N=16–20` FGD, `N=8–10` NGT, `N=30` SUS beta, `N=150` Phase III pilot).
3. Flag internal source ambiguities transparently (e.g., 45-min vs 60-min weekly lock phrasing; spelling variants Ragul/Rahul Ganesh) rather than guessing.
4. Confirm clinical referral messaging never equates a notification sent with a completed referral.

## Expected Outputs
- Verified domain content modules (`frontend/src/data/`).
- Clinically reviewed instrument definitions and rule-versioned triage metadata.
- Accurate AMA reference citations and ethical safety documentation.

## Quality Standards
- Zero fabricated credentials, profile photos, calendar dates, completed events, or clinical findings.
- Zero published unvalidated clinical intervention scripts for the four role-play modules.
- Explicit notice that the platform does not autonomously diagnose or prescribe treatment.

## Dependencies
- Primary truth source for `product-architecture`, `ui-ux-design`, `backend-engineering`, and `technical-documentation`.

## Restrictions
- Never allow an algorithm or AI assistant to diagnose adolescents, change validated scores, or close referrals.
- Never publish personal DOBs or private sensitive identifiers on public pages.
