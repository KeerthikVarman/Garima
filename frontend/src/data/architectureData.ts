// Technical architecture baseline data derived from GARIMA Tech Details.docx (v1.0, 6 August 2026)

export const MICRO_FRONTENDS = [
  {
    name: 'Platform Shell',
    users: 'All authenticated users',
    route: '/platform',
    capabilities: 'Auth hand-off, MFA challenge, role routing, session timeout, shared design tokens, error handling.',
  },
  {
    name: 'Clinician Portal',
    users: 'Clinicians (JIPMER / DMHP / SMVMCH)',
    route: '/platform/clinician',
    capabilities: 'Course builder, assessment configuration, assigned red-flag dashboard, case scores/items, referral & counselling logs.',
  },
  {
    name: 'Teacher Portal',
    users: 'School teachers / facilitators',
    route: '/platform/teacher',
    capabilities: 'Training viewer, class roster, attendance, module delivery tracking, masked red-flag alerts, follow-up initiation.',
  },
  {
    name: 'Student Assessment PWA',
    users: 'Enrolled students (supervised)',
    route: '/platform/student',
    capabilities: 'One item per screen, hard Next lock, 10-min assessment window, pause nudge, encrypted IndexedDB offline sync, device wipe.',
  },
  {
    name: 'Admin / School Onboarding',
    users: 'Research Admin & Platform Admin',
    route: '/platform/admin',
    capabilities: 'Tenant & school onboarding, student UID generation, assignments, scheduling, audit viewer (no default clinical access).',
  },
  {
    name: 'Proxy Entry & Reports',
    users: 'Assistants / Teachers / PI team',
    route: '/platform/proxy',
    capabilities: 'Same-day triage mini-form, paper-form manual entry, collection-method tagging, de-identified exports & analytics.',
  },
];

export const DOMAIN_SERVICES = [
  { name: 'Identity & Tenant Service', owns: 'Users, roles, memberships, tenant claims, privileged MFA policy', scaling: 'High availability · low throughput' },
  { name: 'Institution & Roster Service', owns: 'Schools, classes, sections, student UID & credential vault lifecycle', scaling: 'Burst during onboarding' },
  { name: 'Course Content Service', owns: 'Versioned modules, media metadata, publishing to selected schools', scaling: 'Read-heavy · cacheable' },
  { name: 'Course Delivery Service', owns: 'Teacher assignments, attendance, session delivery evidence', scaling: 'Moderate school-hour load' },
  { name: 'Assessment Authoring Service', owns: 'Instrument templates, scoring-rule versions, temporal windows', scaling: 'Low throughput · high governance' },
  { name: 'Assessment Delivery Service', owns: 'Eligibility, attempt lifecycle, required-answer lock, submissions', scaling: 'Peak on assessment days' },
  { name: 'Offline Sync Service', owns: 'Encrypted batch ingestion, idempotency, conflict quarantine, receipts', scaling: 'Burst on reconnect' },
  { name: 'Scoring & Red-Flag Service', owns: 'Deterministic scoring, rule-version audit, Red Flag events', scaling: 'Queue-driven scaling' },
  { name: 'Referral & Counselling Service', owns: 'Counselling initiation, referral ownership, optimistic version history', scaling: 'Low volume · safety-critical' },
  { name: 'Projection Service', owns: 'Filtered school, clinician, and research read models', scaling: 'Queue-driven · horizontal' },
  { name: 'Notification Service', owns: 'In-app and approved email/SMS delivery; non-silent failure tracking', scaling: 'Async · rate-limited' },
  { name: 'Reporting & Export Service', owns: 'Operational dashboards and de-identified CSV/JSON exports', scaling: 'Batch / async bursts' },
  { name: 'Audit & Compliance Service', owns: 'Append-only access logs, exports, sensitive reads, retention', scaling: 'Write-heavy · append-only' },
];

export const CORE_EVENTS = [
  { event: 'CoursePublished', producer: 'Course Content Service', consumers: 'School Projection, Notification, Audit' },
  { event: 'ModuleDelivered', producer: 'Course Delivery Service', consumers: 'School Projection, Research Projection, Audit' },
  { event: 'AssessmentPublished', producer: 'Assessment Authoring', consumers: 'Eligibility / Package Builder, Notification' },
  { event: 'AssessmentSubmitted', producer: 'Delivery / Sync Service', consumers: 'Scoring, Audit, Research Projection' },
  { event: 'ScoreCalculated', producer: 'Scoring Service', consumers: 'Clinician Projection, Research Projection' },
  { event: 'RedFlagDetected', producer: 'Scoring & Red-Flag', consumers: 'School Projection (masked), Clinician Projection, Notification, Audit' },
  { event: 'CounsellingInitiated', producer: 'Referral Service', consumers: 'Clinician Projection, School Projection (status), Audit' },
  { event: 'ReferralStatusUpdated', producer: 'Referral Service', consumers: 'School (limited), Clinician & Research Projections' },
];

export const PROJECTION_MATRIX = [
  {
    projection: 'School Projection',
    contains: 'School roster UID, class/section, completion status, course delivery, masked red-flag prompt, limited referral stage.',
    excludes: 'Clinical scores (PHQ-9/GAD-7/Y-PSC), item-level responses, clinical notes, unrelated schools.',
  },
  {
    projection: 'Clinician Projection',
    contains: 'Assigned student UID, relevant scores, item responses for assigned cases, red-flag reason, referral & counselling history.',
    excludes: 'Unassigned schools/cases; direct student identity mapping unless protocol permits.',
  },
  {
    projection: 'Research Projection',
    contains: 'De-identified longitudinal scores/responses, timepoint, collection method, school code, scoring-rule version.',
    excludes: 'Student name, admission number, direct contact info, routine clinical notes.',
  },
];

export const TECH_STACK_BASELINE = [
  { layer: 'Frontend', choice: 'React 19 + TypeScript + Vite + Astryx Design System (PWA)' },
  { layer: 'Backend', choice: 'NestJS modular monolith (single primary framework for pilot)' },
  { layer: 'API Contract', choice: 'REST/JSON with OpenAPI 3.1 specification (/api/openapi.json & /api/docs)' },
  { layer: 'Operational DB', choice: 'PostgreSQL 15+ with Row Level Security (local parity via Node 24 node:sqlite)' },
  { layer: 'Offline Storage', choice: 'Service Worker + IndexedDB + Web Crypto API (AES-256-GCM)' },
  { layer: 'Eventing', choice: 'Transactional Outbox table + idempotent projection consumer (queue-ready)' },
  { layer: 'Auth & Isolation', choice: 'Signed short-lived tokens, scrypt hashing, MFA, RBAC/ABAC + tenant RLS' },
  { layer: 'Observability', choice: 'OpenTelemetry-compatible structured JSON logs, metrics (/api/metrics), health checks' },
  { layer: 'Analytical Lake (Future)', choice: 'Encrypted S3-compatible object storage — Bronze / Silver / Gold zones' },
];

export const APPENDIX_C_DECISIONS = [
  'Final cloud provider and India data-residency region (future NIC handover target).',
  'Single shared clinical organization vs. separate clinical tenants per hospital team.',
  'Exact supervised student login method and credential rotation policy.',
  'Target browser/OS minimum versions for older school computer labs.',
  'Approved media formats and offline video caching policy (YouTube links planned to save RAM).',
  'Red-flag notification channels, response SLA, and escalation ownership.',
  'Identity mapping custodian, destruction execution (6 months post-final follow-up), and backup purging.',
  'Clinical content approval/digital signature workflow.',
  'High availability / Multi-AZ requirement during the 4-school pilot.',
  'Future AI / knowledge-graph governance scope (strictly no autonomous diagnosis or referral closure).',
];

export const GALLERY_DIAGRAMS = [
  {
    id: 'journey',
    title: 'Human-Centred GARIMA Journey',
    subtitle: 'Figure 1 · Content, teaching, assessment, red-flag response & counselling',
    caption: 'Connects clinicians, trained school teachers, and adolescents while ensuring clinical details remain strictly masked from schools.',
  },
  {
    id: 'logical',
    title: 'Logical Platform Architecture',
    subtitle: 'Figure 2 · Experience, API/BFF, domain services, platform services & master data',
    caption: 'Modular-monolith pilot preserving clean logical boundaries for future horizontal scaling.',
  },
  {
    id: 'redflag',
    title: 'Red Flag Clinical Safety Workflow',
    subtitle: 'Figure 3 · Masked teacher action prompt vs. full assigned clinician case',
    caption: 'Assessment → validated rules → Red Flag event → notification → referral → clinical review → follow-up. Notification failure never closes a workflow.',
  },
  {
    id: 'masterdata',
    title: 'Master Data, Outbox & Tenant Projections',
    subtitle: 'Figure 4 · Canonical writes vs. isolated read models & future data lake',
    caption: 'Separates live operational transactions from analytical Bronze/Silver/Gold exports and the restricted identity vault.',
  },
  {
    id: 'offline',
    title: 'Offline-First Encrypted Sync Lifecycle',
    subtitle: 'Figure 7 · IndexedDB AES-256-GCM capture, idempotent sync & cache wipe',
    caption: 'Supports rural school connectivity gaps, single-device rotation cleanup, conflict quarantine, and server acknowledgement receipts.',
  },
  {
    id: 'isolation',
    title: 'Defence-in-Depth Multi-Tenant Isolation',
    subtitle: 'Figure 5 · Token claims → API RBAC/ABAC → PostgreSQL RLS → Audit',
    caption: 'Denies cross-school, teacher-to-clinical, and default platform-admin PHI access at multiple enforcement layers.',
  },
];
