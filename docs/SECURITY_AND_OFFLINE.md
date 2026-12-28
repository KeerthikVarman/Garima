# Project GARIMA — Security, Offline Storage & Clinical Safety Guide

## 1. Defense-in-Depth Authorization Matrix

| Resource / Action | STUDENT | TEACHER | CLINICIAN | RESEARCH_ADMIN | PLATFORM_ADMIN |
| --- | :---: | :---: | :---: | :---: | :---: |
| Own assigned assessment package | Allow | Allow (facilitator) | Allow | Allow | Deny |
| Submit own student UID | Allow | School UIDs only | Allow | Allow | Deny |
| Submit another student's UID | **403 Deny** | Cross-school **403** | — | — | Deny |
| `school_projection` (masked alerts, roster) | Deny | **Allow (own school)** | Deny | Deny | Deny |
| `clinician_projection` (scores, item answers, notes) | **403 Deny** | **403 Deny** | **Assigned schools only** | **403 Deny** | **403 Deny** |
| Referral / counselling note mutation | Deny | Masked follow-up init only | Optimistic-lock (`version`) | Deny | Deny |
| School onboarding | Deny | Deny | Deny | Allow | Allow |
| Student UID generation + vault insert | Deny | Deny | Deny | Allow | Deny |
| De-identified research CSV/JSON export | Deny | Deny | Deny | **Allow** | **403 Deny** |
| Append-only audit events | Deny | Deny | Deny | Allow | Allow |

## 2. Offline PWA & Cryptographic Controls
- **No `localStorage` for sensitive data:** Assessment responses are encrypted immediately using Web Crypto API **AES-256-GCM** with a unique 96-bit IV per submission and stored inside IndexedDB (`garima_offline_vault_v1`).
- **Service Worker boundary:** `frontend/public/sw.js` caches only non-sensitive shell assets (`/`, `/index.html`, `/manifest.webmanifest`, `/garima-icon.svg`) and explicitly skips all `/api/*` paths.
- **Sync Idempotency & Conflict Quarantine:** Retrying the same `idempotencyKey` returns the original server receipt (`duplicate_returned`). A second completed submission for the same `(student_uid, instrument_code, timepoint)` with a different key is quarantined (`quarantined_duplicate` or `quarantined_mode_conflict`) — never silently overwritten.
- **Post-Acknowledgement Purge:** Once the server issues a receipt, the encrypted queue item is deleted from IndexedDB, retaining only the minimal non-sensitive receipt.
- **Single-Device Rotation:** Logging out or clicking *Single-Device Clean Rotation & Wipe* clears in-memory state, `sessionStorage` tokens, and ephemeral encryption key handles before the next student uses the tablet.

## 3. Clinical Safety Controls
1. **Screening ≠ Diagnosis:** PHQ-9, GAD-7, and Y-PSC results are deterministic, rule-versioned triage indicators only.
2. **Non-Silent Notification Failure:** If alert delivery fails (`notification_status = 'failed'`), the Red Flag remains `open` and visible in the Clinician Portal.
3. **Zero AI Autonomy:** No AI/ML model or knowledge graph may diagnose, modify screening scores, suppress alerts, or autonomously close referrals.
4. **Protocol Reconciliation:** Proposal p. 7 cites a 60 min/week cap while pp. 8, 11–13, 15, 17, and 28 specify 45 min/week (with 10-min assessment window). Configurable caps default to 45 min/week and 10 min/assessment pending final ethics sign-off.
5. **Reference Download Safety:** `/api/resources/:docKey` maps strictly allowlisted keys (`proposal-pdf`, `tech-details-docx`) preventing directory traversal.
