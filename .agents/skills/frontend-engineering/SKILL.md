---
name: frontend-engineering
description: "Builds Project GARIMA's React 19 + TypeScript + Astryx public research website and six role-based portal experiences with clean routing, state management, and API integration."
---

# Frontend Engineering

## Skill Purpose
Implement maintainable, type-safe, accessible React 19 + TypeScript interfaces integrating the Astryx design system (`@astryxdesign/core`, `@astryxdesign/theme-neutral`), public website pages, and the six role-based platform portals.

## Responsibilities
- Maintain `frontend/` Vite + React 19 + TypeScript project structure and strict `tsconfig.json`.
- Import `@astryxdesign/core/reset.css` and `@astryxdesign/core/astryx.css` before custom theme tokens in `main.tsx`.
- Implement client-side routing with active navigation states, breadcrumbs, mobile drawer, search, filters, expandable timeline cards, profile drawers, and gallery lightbox.
- Wire all portals to authenticated backend REST APIs with loading, empty, error, and optimistic-conflict handling.

## When to Activate
- Building or editing React components, routes, hooks, styles, or API client modules.
- Integrating Astryx components (`npx astryx component <Name>`) or theme tokens.
- Fixing TypeScript, Vite build, responsive layout, or client-side state bugs.

## Required Inputs
- `astryx-project` skill guidelines and `ui-ux-design` token system.
- OpenAPI / REST API contracts from `backend-engineering`.
- Authoritative content models derived from both source documents.

## Execution Workflow
1. Check existing Astryx components and project utilities before adding any new dependency.
2. Keep data models strictly typed; keep authoritative proposal content in dedicated typed data modules.
3. Implement semantic HTML landmarks (`header`, `nav`, `main`, `footer`), ARIA attributes, and keyboard support.
4. Connect forms and portals to the typed API client; never hardcode clinical results or mock silent successes.
5. Run `npx tsc --noEmit` and `npm run build` after every significant change.

## Expected Outputs
- Type-safe React 19 + TypeScript application under `frontend/src/`.
- Working 12-page public site and 6 role-based application portals.
- Clean production bundle (`frontend/dist/`) with zero TypeScript errors.

## Quality Standards
- Zero raw `localStorage` persistence of sensitive assessment responses or unencrypted clinical records.
- Graceful error boundaries and clear API error messaging on network failure.
- Consistent spacing, typography, and component reuse across public and portal surfaces.

## Dependencies
- Relies on `ui-ux-design`, `astryx-project`, `backend-engineering`, and `offline-pwa-engineering`.
- Validated by `testing-qa`.

## Restrictions
- Do not introduce a second competing frontend framework (Angular/Vue/Next).
- Do not install global npm packages or duplicate React/StyleX versions.
- Do not present demo sandbox data as real completed research findings.
