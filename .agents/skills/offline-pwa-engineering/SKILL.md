---
name: offline-pwa-engineering
description: "Implements GARIMA's offline-first Student Assessment PWA using Service Worker, IndexedDB, Web Crypto AES-256-GCM encryption, idempotent sync queue, conflict quarantine, and single-device session wipe."
---

# Offline PWA Engineering

## Skill Purpose
Ensure rural and low-bandwidth school assessments run reliably without active internet connectivity while protecting adolescent responses through client-side encryption, deterministic sync, and clean single-device rotation.

## Responsibilities
- Maintain `manifest.webmanifest` and Service Worker (`sw.js`) caching the app shell and authorized assessment packages.
- Build structured IndexedDB stores (`assessment_packages`, `local_attempts`, `sync_queue`, `sync_receipts`, `session_keys`).
- Encrypt local responses with Web Crypto API (`AES-256-GCM`, unique 96-bit IV per payload) and wipe plaintext buffers and keys after server acknowledgement.
- Support idempotent retry with `submission_id`, server receipt tracking, conflict quarantine display, and supervised clean logout for single-device rotation.

## When to Activate
- Creating or editing Service Worker, web manifest, IndexedDB wrapper, crypto helpers, sync queue, or student session runner.
- Testing airplane-mode completion, reconnect burst sync, duplicate retry handling, or device handoff cleanup.

## Required Inputs
- `GARIMA Tech Details.docx` Section 11 (Offline-First Architecture and Sync Protocol).
- `backend-engineering` sync API contract (`POST /api/sync/batches`, `GET /api/sync/receipts`).
- `application-security` key-lifecycle and wipe requirements.

## Execution Workflow
1. Cache only non-sensitive shell assets and versioned assessment package definitions in Service Worker Cache Storage.
2. Persist in-progress and completed student attempts exclusively inside IndexedDB encrypted with AES-256-GCM.
3. Enforce hard `Next` lock and temporal/session-lock timer locally during offline execution.
4. On reconnect (or manual sync trigger), submit encrypted batch envelopes with idempotency keys and verify server receipts.
5. Delete encrypted response payload and ephemeral key from IndexedDB once the server confirms receipt; retain minimal non-sensitive receipt only.
6. Provide a mandatory clean-session confirmation step wiping in-memory state, session keys, and student credentials before rotating to the next student.

## Expected Outputs
- Working PWA manifest, Service Worker, IndexedDB + Web Crypto module, and offline sync hook under `frontend/src/offline/`.
- Verified unit tests for AES-256-GCM encrypt/decrypt roundtrip, tamper rejection, and cleanup.
- Playwright verification of offline assessment flow and clean logout handoff.

## Quality Standards
- Zero sensitive responses or tokens stored in plain `localStorage`.
- Zero silent overwrite when two completed submissions exist for the same `student_uid` and timepoint.
- Clear offline/pending/synced/conflict UI indicators accessible to teachers and facilitators.

## Dependencies
- Works tightly with `frontend-engineering`, `backend-engineering`, and `application-security`.

## Restrictions
- Never cache authenticated API responses containing clinical PHI in the Service Worker cache.
- Never score incomplete partial attempts as completed submissions.
- Never embed a shared static master encryption key in frontend source code.
