-- Project GARIMA — Canonical PostgreSQL Operational Schema (Baseline v1.0)
-- Authoritative reference: GARIMA Tech Details.docx (Section 8, 9, 10, Appendix B)
-- Production target: PostgreSQL 15+ with Row Level Security (see 002_rls_policies.sql)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tenants & Identity
CREATE TABLE IF NOT EXISTS tenants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  tenant_type     TEXT NOT NULL CHECK (tenant_type IN ('school','clinical','research','platform')),
  district        TEXT,
  status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username          TEXT NOT NULL UNIQUE,
  email             TEXT,
  full_name         TEXT NOT NULL,
  password_hash     TEXT NOT NULL,
  role              TEXT NOT NULL CHECK (role IN ('STUDENT','TEACHER','CLINICIAN','RESEARCH_ADMIN','PLATFORM_ADMIN')),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  school_id         UUID,
  clinical_team_id  TEXT,
  access_scope      TEXT NOT NULL DEFAULT 'standard',
  mfa_enabled       BOOLEAN NOT NULL DEFAULT FALSE,
  status            TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','locked','disabled')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Institutions, Schools, Classes & Student Identity Vault
CREATE TABLE IF NOT EXISTS schools (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  code            TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  district        TEXT NOT NULL,
  sector          TEXT NOT NULL CHECK (sector IN ('government','private')),
  setting         TEXT NOT NULL CHECK (setting IN ('rural','urban')),
  status          TEXT NOT NULL DEFAULT 'active',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS classes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  school_id       UUID NOT NULL REFERENCES schools(id),
  grade           TEXT NOT NULL,
  section         TEXT NOT NULL,
  UNIQUE (school_id, grade, section)
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_uid     TEXT NOT NULL UNIQUE,
  user_id         UUID UNIQUE REFERENCES users(id),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  school_id       UUID NOT NULL REFERENCES schools(id),
  class_id        UUID REFERENCES classes(id),
  sex_category    TEXT CHECK (sex_category IN ('female','male','other','unspecified')),
  language_code   TEXT NOT NULL DEFAULT 'ta',
  consent_status  TEXT NOT NULL DEFAULT 'pending' CHECK (consent_status IN ('pending','verified','withdrawn')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Separately protected identity mapping vault (restricted custodian access only)
CREATE TABLE IF NOT EXISTS student_identity_vault (
  student_uid         TEXT PRIMARY KEY REFERENCES student_profiles(student_uid),
  encrypted_name_ref  BYTEA NOT NULL,
  encryption_key_id   TEXT NOT NULL,
  custodian_note      TEXT,
  destroy_after_date  DATE,
  destroyed_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinician_school_assignments (
  clinician_user_id   UUID NOT NULL REFERENCES users(id),
  school_id           UUID NOT NULL REFERENCES schools(id),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  assigned_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (clinician_user_id, school_id)
);

-- 3. Courses & Delivery Logs
CREATE TABLE IF NOT EXISTS courses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT NOT NULL UNIQUE,
  title           TEXT NOT NULL,
  version         INTEGER NOT NULL DEFAULT 1,
  summary         TEXT NOT NULL,
  cvi_status      TEXT NOT NULL DEFAULT 'draft' CHECK (cvi_status IN ('draft','pending_validation','validated')),
  published       BOOLEAN NOT NULL DEFAULT FALSE,
  author_user_id  UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_assignments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id       UUID NOT NULL REFERENCES courses(id),
  school_id       UUID NOT NULL REFERENCES schools(id),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  assigned_by     UUID REFERENCES users(id),
  assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, school_id)
);

CREATE TABLE IF NOT EXISTS delivery_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id       UUID NOT NULL REFERENCES courses(id),
  school_id       UUID NOT NULL REFERENCES schools(id),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  teacher_user_id UUID NOT NULL REFERENCES users(id),
  class_label     TEXT NOT NULL,
  attendance_count INTEGER NOT NULL CHECK (attendance_count >= 0),
  session_minutes INTEGER NOT NULL CHECK (session_minutes BETWEEN 1 AND 60),
  notes           TEXT,
  delivered_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id       UUID NOT NULL REFERENCES schools(id),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  student_uid     TEXT NOT NULL REFERENCES student_profiles(student_uid),
  module_slug     TEXT NOT NULL,
  present         BOOLEAN NOT NULL,
  recorded_by     UUID NOT NULL REFERENCES users(id),
  recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Assessments, Windows, Attempts & Responses
CREATE TABLE IF NOT EXISTS assessment_templates (
  code                TEXT PRIMARY KEY,
  title               TEXT NOT NULL,
  category            TEXT NOT NULL CHECK (category IN ('clinical_screening','stigma_outcome','help_seeking','usability')),
  version             TEXT NOT NULL,
  item_count          INTEGER NOT NULL,
  time_limit_minutes  INTEGER NOT NULL DEFAULT 10,
  scoring_rule_ver    TEXT NOT NULL,
  items_json          JSONB NOT NULL,
  active              BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS assessment_windows (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id       UUID NOT NULL REFERENCES schools(id),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  instrument_code TEXT NOT NULL REFERENCES assessment_templates(code),
  timepoint       TEXT NOT NULL CHECK (timepoint IN ('baseline','month_3','month_6')),
  opens_at        TIMESTAMPTZ NOT NULL,
  closes_at       TIMESTAMPTZ NOT NULL,
  active          BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS assessment_submissions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key     TEXT NOT NULL UNIQUE,
  student_uid         TEXT NOT NULL REFERENCES student_profiles(student_uid),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  school_id           UUID NOT NULL REFERENCES schools(id),
  instrument_code     TEXT NOT NULL REFERENCES assessment_templates(code),
  instrument_version  TEXT NOT NULL,
  scoring_rule_ver    TEXT NOT NULL,
  timepoint           TEXT NOT NULL CHECK (timepoint IN ('baseline','month_3','month_6')),
  collection_method   TEXT NOT NULL CHECK (collection_method IN ('digital_self','single_device_rotation','paper_manual_entry','triage_mini_form')),
  answers_json        JSONB NOT NULL,
  duration_seconds    INTEGER,
  conflict_status     TEXT NOT NULL DEFAULT 'none' CHECK (conflict_status IN ('none','quarantined_duplicate','quarantined_mode_conflict','resolved')),
  submitted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Clinical Scores, Red Flags, Referrals & Counselling Actions
CREATE TABLE IF NOT EXISTS clinical_scores (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id       UUID NOT NULL UNIQUE REFERENCES assessment_submissions(id),
  student_uid         TEXT NOT NULL REFERENCES student_profiles(student_uid),
  school_id           UUID NOT NULL REFERENCES schools(id),
  instrument_code     TEXT NOT NULL,
  scoring_rule_ver    TEXT NOT NULL,
  total_score         NUMERIC(6,2) NOT NULL,
  severity_band       TEXT NOT NULL,
  is_red_flag         BOOLEAN NOT NULL DEFAULT FALSE,
  red_flag_reason     TEXT,
  calculated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS red_flags (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id           UUID NOT NULL REFERENCES assessment_submissions(id),
  student_uid             TEXT NOT NULL REFERENCES student_profiles(student_uid),
  school_id               UUID NOT NULL REFERENCES schools(id),
  tenant_id               UUID NOT NULL REFERENCES tenants(id),
  instrument_code         TEXT NOT NULL,
  scoring_rule_ver        TEXT NOT NULL,
  severity_level          TEXT NOT NULL CHECK (severity_level IN ('elevated','high','acute')),
  reason_summary          TEXT NOT NULL,
  masked_teacher_prompt   TEXT NOT NULL,
  notification_status     TEXT NOT NULL DEFAULT 'pending' CHECK (notification_status IN ('pending','delivered','failed')),
  status                  TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','follow_up_initiated','referred','in_review','resolved_by_clinician')),
  assigned_clinician_id   UUID REFERENCES users(id),
  referral_node           TEXT CHECK (referral_node IN ('DMHP_VILLUPURAM','JIPMER_PUDUCHERRY','SMVMCH_CAP')),
  version                 INTEGER NOT NULL DEFAULT 1,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS counselling_actions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  red_flag_id         UUID NOT NULL REFERENCES red_flags(id),
  actor_user_id       UUID NOT NULL REFERENCES users(id),
  actor_role          TEXT NOT NULL,
  action_type         TEXT NOT NULL CHECK (action_type IN ('teacher_follow_up_initiated','referral_assigned','clinician_review','counselling_note','status_change','notification_retry')),
  clinical_note       TEXT,
  previous_status     TEXT,
  new_status          TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tenant Read Projections (derived from outbox events, never directly edited by clients)
CREATE TABLE IF NOT EXISTS school_projection (
  id                    TEXT PRIMARY KEY,
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  school_id             UUID NOT NULL REFERENCES schools(id),
  student_uid           TEXT NOT NULL,
  class_label           TEXT,
  latest_timepoint      TEXT,
  completion_status     TEXT NOT NULL,
  masked_alert_active   BOOLEAN NOT NULL DEFAULT FALSE,
  masked_alert_message  TEXT,
  referral_stage_label  TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinician_projection (
  red_flag_id           UUID PRIMARY KEY REFERENCES red_flags(id),
  school_id             UUID NOT NULL REFERENCES schools(id),
  assigned_clinician_id UUID,
  student_uid           TEXT NOT NULL,
  instrument_code       TEXT NOT NULL,
  total_score           NUMERIC(6,2),
  severity_band         TEXT,
  item_responses_json   JSONB,
  red_flag_reason       TEXT NOT NULL,
  referral_node         TEXT,
  status                TEXT NOT NULL,
  notification_status   TEXT NOT NULL,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS research_projection (
  submission_id         UUID PRIMARY KEY REFERENCES assessment_submissions(id),
  school_code           TEXT NOT NULL,
  student_uid           TEXT NOT NULL,
  sex_category          TEXT,
  instrument_code       TEXT NOT NULL,
  timepoint             TEXT NOT NULL,
  collection_method     TEXT NOT NULL,
  total_score           NUMERIC(6,2),
  red_flag_triggered    BOOLEAN NOT NULL DEFAULT FALSE,
  scoring_rule_ver      TEXT NOT NULL,
  submitted_at          TIMESTAMPTZ NOT NULL
);

-- 7. Platform Outbox, Sync Receipts, Notifications, Audit & Contact
CREATE TABLE IF NOT EXISTS outbox_events (
  event_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aggregate_id    TEXT NOT NULL,
  tenant_id       UUID,
  event_type      TEXT NOT NULL,
  schema_version  INTEGER NOT NULL DEFAULT 1,
  payload_json    JSONB NOT NULL,
  processed_at    TIMESTAMPTZ,
  occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sync_receipts (
  server_receipt_id TEXT PRIMARY KEY,
  idempotency_key   TEXT NOT NULL UNIQUE,
  submission_id     UUID REFERENCES assessment_submissions(id),
  student_uid       TEXT NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('accepted','duplicate_returned','quarantined_conflict')),
  received_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID,
  recipient_role  TEXT NOT NULL,
  red_flag_id     UUID REFERENCES red_flags(id),
  channel         TEXT NOT NULL CHECK (channel IN ('in_app','email','sms')),
  summary         TEXT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('pending','delivered','failed')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id   UUID,
  actor_role      TEXT,
  tenant_id       UUID,
  action          TEXT NOT NULL,
  resource_type   TEXT NOT NULL,
  resource_id     TEXT,
  metadata_json   JSONB,
  occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  email           TEXT NOT NULL,
  institution     TEXT,
  topic           TEXT NOT NULL,
  message         TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_student_tp ON assessment_submissions(student_uid, instrument_code, timepoint);
CREATE INDEX IF NOT EXISTS idx_red_flags_school_status ON red_flags(school_id, status);
CREATE INDEX IF NOT EXISTS idx_outbox_unprocessed ON outbox_events(processed_at) WHERE processed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_audit_occurred ON audit_events(occurred_at DESC);
