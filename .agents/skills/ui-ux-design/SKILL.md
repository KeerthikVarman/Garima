---
name: ui-ux-design
description: "Designs institutional healthcare UX, visual hierarchy, Deep Navy/White/Teal design tokens, accessible interactions, and Astryx-aligned UI patterns for Project GARIMA."
---

# UI/UX Design

## Skill Purpose
Deliver a dignified, calm, trustworthy institutional healthcare research experience for Project GARIMA — balancing academic credibility for policymakers/clinicians with warmth, clarity, and cognitive accessibility for adolescents and rural school teachers.

## Responsibilities
- Maintain the Deep Navy (`#0B2545`), Crisp White (`#FFFFFF` / `#F5F8FA`), and Clinical Teal (`#0D9488` / `#0F766E`) visual identity and typography scale.
- Enforce WCAG 2.1 AA contrast, readable font sizes, keyboard focus visibility, and reduced-motion preferences.
- Design sensitive adolescent flows (one item per screen, calm supportive copy, pause nudges, hard Next lock, clean session handoff).
- Ensure visual inclusivity for slow learners (high contrast, structured iconography, uncluttered layout).

## When to Activate
- Creating or modifying Astryx theme tokens, shared layout primitives, navigation, or page compositions.
- Reviewing responsive behavior across desktop, tablet, and mobile viewports.
- Auditing pages for clarity, whitespace, accessibility, and tone.

## Required Inputs
- `astryx-project` skill rules and installed `@astryxdesign/core` components/tokens.
- Target persona (public visitor, student, teacher, clinician, research admin, platform admin).
- Authoritative research copy from the ICMR proposal.

## Execution Workflow
1. Confirm persona needs, sensitivity level, and primary task before laying out screens.
2. Reuse shared design tokens (`--garima-navy`, `--garima-teal`, `--garima-surface`, spacing/radius/typography scales) alongside Astryx CSS tokens.
3. Structure clear hierarchy: landmark header, breadcrumb trail, concise lead, structured sections, and purposeful CTAs.
4. Verify empty, loading, error, offline, and confirmation states for every interactive flow.
5. Check mobile responsiveness (360px–414px), tablet (768px–1024px), and desktop (1280px+).

## Expected Outputs
- Cohesive design-token stylesheet and reusable UI component specs.
- Accessible, responsive layouts for all 12 public pages and 6 platform portals.
- Initials-based investigator avatars and clean vector architecture diagrams (no fabricated photos).

## Quality Standards
- Zero cartoonish healthcare art, excessive gradients, or generic SaaS/admin clutter.
- Every button, card action, and link communicates a real destination or workflow.
- High-contrast text (>= 4.5:1 body, >= 3:1 large text and UI controls) and visible `:focus-visible` states.

## Dependencies
- Works alongside `astryx-project` and `frontend-engineering`.
- Coordinates with `healthcare-research-domain` for adolescent-sensitive wording and disclaimer placement.

## Restrictions
- Do not fabricate profile photographs, institutional logos, or clinical outcome charts.
- Do not display private investigator personal data (DOB, superannuation dates).
- Do not use decorative non-functional controls or intrusive animations.
