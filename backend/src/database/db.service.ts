import { Injectable, OnModuleInit } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { encryptVaultValue, hashPassword } from '../config/security';
import { INSTRUMENT_TEMPLATES, evaluateSubmission } from '../modules/clinical/scoring';

export const SANDBOX_DEMO_CREDENTIALS = [
  { username: 'student_demo', password: 'GarimaStudent!2026', role: 'STUDENT', note: 'Assigned synthetic UID GRM-S1-001 (School 1)' },
  { username: 'teacher_demo', password: 'GarimaTeacher!2026', role: 'TEACHER', note: 'School 1 facilitator — masked alerts only, zero clinical scores' },
  { username: 'clinician_demo', password: 'GarimaClinician!2026', role: 'CLINICIAN', note: 'MFA demo code: 246810 · Assigned to Schools 1 & 2' },
  { username: 'research_demo', password: 'GarimaResearch!2026', role: 'RESEARCH_ADMIN', note: 'MFA demo code: 246810 · De-identified exports & onboarding' },
  { username: 'admin_demo', password: 'GarimaAdmin!2026', role: 'PLATFORM_ADMIN', note: 'MFA demo code: 246810 · Ops/audit only, zero default clinical access' },
];

export const SANDBOX_MFA_CODE = '246810';

@Injectable()
export class DbService implements OnModuleInit {
  public db!: DatabaseSync;
  public metrics = {
    requestsTotal: 0,
    submissionsAccepted: 0,
    submissionsDuplicated: 0,
    submissionsQuarantined: 0,
    redFlagsCreated: 0,
    notificationFailures: 0,
    exportsGenerated: 0,
    authFailures: 0,
  };

  onModuleInit(): void {
    this.init();
  }

  public init(overridePath?: string): void {
    if (this.db) return;
    const resolved =
      overridePath ||
      process.env.GARIMA_SQLITE_PATH ||
      path.resolve(process.cwd(), 'backend', 'data', 'garima_sandbox.sqlite');
    if (resolved !== ':memory:') {
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
    }
    this.db = new DatabaseSync(resolved);
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.migrate();
    this.seed();
  }

  public transaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const result = fn();
      this.db.exec('COMMIT;');
      return result;
    } catch (err) {
      this.db.exec('ROLLBACK;');
      throw err;
    }
  }

  private migrate(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tenants (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        tenant_type TEXT NOT NULL CHECK (tenant_type IN ('school','clinical','research','platform')),
        district TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        email TEXT,
        full_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('STUDENT','TEACHER','CLINICIAN','RESEARCH_ADMIN','PLATFORM_ADMIN')),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        school_id TEXT,
        clinical_team_id TEXT,
        access_scope TEXT NOT NULL DEFAULT 'standard',
        mfa_enabled INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS schools (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        district TEXT NOT NULL,
        sector TEXT NOT NULL CHECK (sector IN ('government','private')),
        setting TEXT NOT NULL CHECK (setting IN ('rural','urban')),
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS classes (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        school_id TEXT NOT NULL REFERENCES schools(id),
        grade TEXT NOT NULL,
        section TEXT NOT NULL,
        UNIQUE (school_id, grade, section)
      );

      CREATE TABLE IF NOT EXISTS student_profiles (
        id TEXT PRIMARY KEY,
        student_uid TEXT NOT NULL UNIQUE,
        user_id TEXT UNIQUE REFERENCES users(id),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        school_id TEXT NOT NULL REFERENCES schools(id),
        class_id TEXT REFERENCES classes(id),
        class_label TEXT NOT NULL,
        sex_category TEXT NOT NULL DEFAULT 'unspecified',
        language_code TEXT NOT NULL DEFAULT 'ta',
        consent_status TEXT NOT NULL DEFAULT 'verified',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS student_identity_vault (
        student_uid TEXT PRIMARY KEY REFERENCES student_profiles(student_uid),
        encrypted_name_ref TEXT NOT NULL,
        encryption_key_id TEXT NOT NULL,
        custodian_note TEXT,
        destroy_after_date TEXT,
        destroyed_at TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS clinician_school_assignments (
        clinician_user_id TEXT NOT NULL REFERENCES users(id),
        school_id TEXT NOT NULL REFERENCES schools(id),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        assigned_at TEXT NOT NULL,
        PRIMARY KEY (clinician_user_id, school_id)
      );

      CREATE TABLE IF NOT EXISTS courses (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        summary TEXT NOT NULL,
        facilitator_guide TEXT NOT NULL,
        duration_minutes INTEGER NOT NULL DEFAULT 45,
        cvi_status TEXT NOT NULL DEFAULT 'pending_validation',
        published INTEGER NOT NULL DEFAULT 1,
        author_user_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS course_assignments (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL REFERENCES courses(id),
        school_id TEXT NOT NULL REFERENCES schools(id),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        assigned_by TEXT,
        assigned_at TEXT NOT NULL,
        UNIQUE (course_id, school_id)
      );

      CREATE TABLE IF NOT EXISTS delivery_logs (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL REFERENCES courses(id),
        school_id TEXT NOT NULL REFERENCES schools(id),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        teacher_user_id TEXT NOT NULL REFERENCES users(id),
        class_label TEXT NOT NULL,
        attendance_count INTEGER NOT NULL,
        session_minutes INTEGER NOT NULL,
        notes TEXT,
        delivered_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS attendance_records (
        id TEXT PRIMARY KEY,
        school_id TEXT NOT NULL REFERENCES schools(id),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        student_uid TEXT NOT NULL REFERENCES student_profiles(student_uid),
        module_slug TEXT NOT NULL,
        present INTEGER NOT NULL,
        recorded_by TEXT NOT NULL REFERENCES users(id),
        recorded_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS assessment_templates (
        code TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        version TEXT NOT NULL,
        item_count INTEGER NOT NULL,
        time_limit_minutes INTEGER NOT NULL DEFAULT 10,
        scoring_rule_ver TEXT NOT NULL,
        non_diagnostic_notice TEXT NOT NULL,
        items_json TEXT NOT NULL,
        active INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS assessment_windows (
        id TEXT PRIMARY KEY,
        school_id TEXT NOT NULL REFERENCES schools(id),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        instrument_code TEXT NOT NULL REFERENCES assessment_templates(code),
        timepoint TEXT NOT NULL CHECK (timepoint IN ('baseline','month_3','month_6')),
        opens_at TEXT NOT NULL,
        closes_at TEXT NOT NULL,
        active INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS assessment_submissions (
        id TEXT PRIMARY KEY,
        idempotency_key TEXT NOT NULL UNIQUE,
        student_uid TEXT NOT NULL REFERENCES student_profiles(student_uid),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        school_id TEXT NOT NULL REFERENCES schools(id),
        instrument_code TEXT NOT NULL REFERENCES assessment_templates(code),
        instrument_version TEXT NOT NULL,
        scoring_rule_ver TEXT NOT NULL,
        timepoint TEXT NOT NULL CHECK (timepoint IN ('baseline','month_3','month_6')),
        collection_method TEXT NOT NULL CHECK (collection_method IN ('digital_self','single_device_rotation','paper_manual_entry','triage_mini_form')),
        answers_json TEXT NOT NULL,
        duration_seconds INTEGER,
        conflict_status TEXT NOT NULL DEFAULT 'none' CHECK (conflict_status IN ('none','quarantined_duplicate','quarantined_mode_conflict','resolved')),
        submitted_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS clinical_scores (
        id TEXT PRIMARY KEY,
        submission_id TEXT NOT NULL UNIQUE REFERENCES assessment_submissions(id),
        student_uid TEXT NOT NULL REFERENCES student_profiles(student_uid),
        school_id TEXT NOT NULL REFERENCES schools(id),
        instrument_code TEXT NOT NULL,
        scoring_rule_ver TEXT NOT NULL,
        total_score REAL NOT NULL,
        severity_band TEXT NOT NULL,
        is_red_flag INTEGER NOT NULL DEFAULT 0,
        red_flag_reason TEXT,
        calculated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS red_flags (
        id TEXT PRIMARY KEY,
        submission_id TEXT NOT NULL REFERENCES assessment_submissions(id),
        student_uid TEXT NOT NULL REFERENCES student_profiles(student_uid),
        school_id TEXT NOT NULL REFERENCES schools(id),
        tenant_id TEXT NOT NULL REFERENCES tenants(id),
        instrument_code TEXT NOT NULL,
        scoring_rule_ver TEXT NOT NULL,
        severity_level TEXT NOT NULL CHECK (severity_level IN ('elevated','high','acute')),
        reason_summary TEXT NOT NULL,
        masked_teacher_prompt TEXT NOT NULL,
        notification_status TEXT NOT NULL DEFAULT 'pending' CHECK (notification_status IN ('pending','delivered','failed')),
        status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','follow_up_initiated','referred','in_review','resolved_by_clinician')),
        assigned_clinician_id TEXT REFERENCES users(id),
        referral_node TEXT,
        version INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS counselling_actions (
        id TEXT PRIMARY KEY,
        red_flag_id TEXT NOT NULL REFERENCES red_flags(id),
        actor_user_id TEXT NOT NULL REFERENCES users(id),
        actor_role TEXT NOT NULL,
        action_type TEXT NOT NULL,
        clinical_note TEXT,
        previous_status TEXT,
        new_status TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS school_projection (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        school_id TEXT NOT NULL,
        student_uid TEXT NOT NULL,
        class_label TEXT,
        latest_timepoint TEXT,
        completion_status TEXT NOT NULL,
        masked_alert_active INTEGER NOT NULL DEFAULT 0,
        masked_alert_message TEXT,
        referral_stage_label TEXT,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS clinician_projection (
        red_flag_id TEXT PRIMARY KEY REFERENCES red_flags(id),
        school_id TEXT NOT NULL,
        assigned_clinician_id TEXT,
        student_uid TEXT NOT NULL,
        instrument_code TEXT NOT NULL,
        total_score REAL,
        severity_band TEXT,
        item_responses_json TEXT,
        red_flag_reason TEXT NOT NULL,
        referral_node TEXT,
        status TEXT NOT NULL,
        notification_status TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS research_projection (
        submission_id TEXT PRIMARY KEY REFERENCES assessment_submissions(id),
        school_code TEXT NOT NULL,
        student_uid TEXT NOT NULL,
        sex_category TEXT,
        instrument_code TEXT NOT NULL,
        timepoint TEXT NOT NULL,
        collection_method TEXT NOT NULL,
        total_score REAL,
        red_flag_triggered INTEGER NOT NULL DEFAULT 0,
        scoring_rule_ver TEXT NOT NULL,
        submitted_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS outbox_events (
        event_id TEXT PRIMARY KEY,
        aggregate_id TEXT NOT NULL,
        tenant_id TEXT,
        event_type TEXT NOT NULL,
        schema_version INTEGER NOT NULL DEFAULT 1,
        payload_json TEXT NOT NULL,
        processed_at TEXT,
        occurred_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sync_receipts (
        server_receipt_id TEXT PRIMARY KEY,
        idempotency_key TEXT NOT NULL UNIQUE,
        submission_id TEXT,
        student_uid TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('accepted','duplicate_returned','quarantined_conflict')),
        received_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        tenant_id TEXT,
        recipient_role TEXT NOT NULL,
        red_flag_id TEXT,
        channel TEXT NOT NULL,
        summary TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS audit_events (
        id TEXT PRIMARY KEY,
        actor_user_id TEXT,
        actor_role TEXT,
        tenant_id TEXT,
        action TEXT NOT NULL,
        resource_type TEXT NOT NULL,
        resource_id TEXT,
        metadata_json TEXT,
        occurred_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS contact_inquiries (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        institution TEXT,
        topic TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS gallery_photos (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        location TEXT,
        event_date TEXT,
        description TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        image_data_url TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  public recordAudit(entry: {
    actorUserId?: string | null;
    actorRole?: string | null;
    tenantId?: string | null;
    action: string;
    resourceType: string;
    resourceId?: string | null;
    metadata?: Record<string, unknown>;
  }): void {
    this.db
      .prepare(
        `INSERT INTO audit_events (id, actor_user_id, actor_role, tenant_id, action, resource_type, resource_id, metadata_json, occurred_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        crypto.randomUUID(),
        entry.actorUserId ?? null,
        entry.actorRole ?? null,
        entry.tenantId ?? null,
        entry.action,
        entry.resourceType,
        entry.resourceId ?? null,
        entry.metadata ? JSON.stringify(entry.metadata) : null,
        new Date().toISOString(),
      );
  }

  public writeOutbox(eventType: string, aggregateId: string, tenantId: string | null, payload: Record<string, unknown>): string {
    const eventId = crypto.randomUUID();
    this.db
      .prepare(
        `INSERT INTO outbox_events (event_id, aggregate_id, tenant_id, event_type, schema_version, payload_json, occurred_at)
         VALUES (?, ?, ?, ?, 1, ?, ?)`,
      )
      .run(eventId, aggregateId, tenantId, eventType, JSON.stringify(payload), new Date().toISOString());
    return eventId;
  }

  public flushOutbox(): void {
    const pending = this.db
      .prepare(`SELECT * FROM outbox_events WHERE processed_at IS NULL ORDER BY occurred_at ASC`)
      .all() as Array<{ event_id: string; aggregate_id: string; tenant_id: string | null; event_type: string; payload_json: string }>;

    const now = new Date().toISOString();
    for (const evt of pending) {
      const payload = JSON.parse(evt.payload_json) as Record<string, any>;

      if (evt.event_type === 'AssessmentSubmitted' && payload.submissionId) {
        const sub = this.db
          .prepare(`SELECT s.*, sp.sex_category, sp.class_label, sc.code AS school_code FROM assessment_submissions s
                    JOIN student_profiles sp ON sp.student_uid = s.student_uid
                    JOIN schools sc ON sc.id = s.school_id
                    WHERE s.id = ?`)
          .get(payload.submissionId) as any;
        if (sub) {
          this.db
            .prepare(
              `INSERT INTO research_projection (submission_id, school_code, student_uid, sex_category, instrument_code, timepoint, collection_method, total_score, red_flag_triggered, scoring_rule_ver, submitted_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(submission_id) DO UPDATE SET
                 total_score = excluded.total_score,
                 red_flag_triggered = excluded.red_flag_triggered`,
            )
            .run(
              sub.id,
              sub.school_code,
              sub.student_uid,
              sub.sex_category,
              sub.instrument_code,
              sub.timepoint,
              sub.collection_method,
              payload.totalScore ?? null,
              payload.isRedFlag ? 1 : 0,
              sub.scoring_rule_ver,
              sub.submitted_at,
            );

          this.db
            .prepare(
              `INSERT INTO school_projection (id, tenant_id, school_id, student_uid, class_label, latest_timepoint, completion_status, masked_alert_active, masked_alert_message, referral_stage_label, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, 'completed', ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 latest_timepoint = excluded.latest_timepoint,
                 completion_status = 'completed',
                 masked_alert_active = MAX(school_projection.masked_alert_active, excluded.masked_alert_active),
                 masked_alert_message = COALESCE(excluded.masked_alert_message, school_projection.masked_alert_message),
                 referral_stage_label = COALESCE(excluded.referral_stage_label, school_projection.referral_stage_label),
                 updated_at = excluded.updated_at`,
            )
            .run(
              `${sub.school_id}:${sub.student_uid}`,
              sub.tenant_id,
              sub.school_id,
              sub.student_uid,
              sub.class_label,
              sub.timepoint,
              payload.isRedFlag ? 1 : 0,
              payload.isRedFlag ? payload.maskedTeacherPrompt : null,
              payload.isRedFlag ? 'Support follow-up pending' : null,
              now,
            );
        }
      }

      if (evt.event_type === 'RedFlagDetected' && payload.redFlagId) {
        const rf = this.db
          .prepare(`SELECT rf.*, cs.total_score, cs.severity_band, s.answers_json
                    FROM red_flags rf
                    JOIN assessment_submissions s ON s.id = rf.submission_id
                    LEFT JOIN clinical_scores cs ON cs.submission_id = rf.submission_id
                    WHERE rf.id = ?`)
          .get(payload.redFlagId) as any;
        if (rf) {
          this.db
            .prepare(
              `INSERT INTO clinician_projection (red_flag_id, school_id, assigned_clinician_id, student_uid, instrument_code, total_score, severity_band, item_responses_json, red_flag_reason, referral_node, status, notification_status, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(red_flag_id) DO UPDATE SET
                 assigned_clinician_id = excluded.assigned_clinician_id,
                 referral_node = excluded.referral_node,
                 status = excluded.status,
                 notification_status = excluded.notification_status,
                 updated_at = excluded.updated_at`,
            )
            .run(
              rf.id,
              rf.school_id,
              rf.assigned_clinician_id,
              rf.student_uid,
              rf.instrument_code,
              rf.total_score,
              rf.severity_band,
              rf.answers_json,
              rf.reason_summary,
              rf.referral_node,
              rf.status,
              rf.notification_status,
              now,
            );
        }
      }

      if ((evt.event_type === 'CounsellingInitiated' || evt.event_type === 'ReferralStatusUpdated') && payload.redFlagId) {
        const rf = this.db.prepare(`SELECT * FROM red_flags WHERE id = ?`).get(payload.redFlagId) as any;
        if (rf) {
          this.db
            .prepare(
              `UPDATE clinician_projection
               SET status = ?, referral_node = ?, assigned_clinician_id = ?, notification_status = ?, updated_at = ?
               WHERE red_flag_id = ?`,
            )
            .run(rf.status, rf.referral_node, rf.assigned_clinician_id, rf.notification_status, now, rf.id);

          const stageLabel =
            rf.status === 'resolved_by_clinician'
              ? 'Closed by clinician'
              : rf.status === 'in_review'
                ? 'Under clinical review'
                : rf.status === 'referred'
                  ? 'Referred to clinical node'
                  : rf.status === 'follow_up_initiated'
                    ? 'Teacher follow-up initiated'
                    : 'Support follow-up pending';

          this.db
            .prepare(
              `UPDATE school_projection
               SET referral_stage_label = ?, updated_at = ?
               WHERE school_id = ? AND student_uid = ?`,
            )
            .run(stageLabel, now, rf.school_id, rf.student_uid);
        }
      }

      this.db.prepare(`UPDATE outbox_events SET processed_at = ? WHERE event_id = ?`).run(now, evt.event_id);
    }
  }

  private seed(): void {
    const existing = this.db.prepare(`SELECT COUNT(*) AS count FROM tenants`).get() as { count: number };
    if (existing.count > 0) return;

    const now = new Date().toISOString();
    this.transaction(() => {
      // Tenants (explicitly synthetic sandbox fixtures)
      const tSchool1 = '11111111-1111-4111-8111-111111111101';
      const tSchool2 = '11111111-1111-4111-8111-111111111102';
      const tClinical = '22222222-2222-4222-8222-222222222201';
      const tResearch = '33333333-3333-4333-8333-333333333301';
      const tPlatform = '44444444-4444-4444-8444-444444444401';

      const insertTenant = this.db.prepare(
        `INSERT INTO tenants (id, code, name, tenant_type, district, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      );
      insertTenant.run(tSchool1, 'SANDBOX-SCH-01', 'Sandbox School 1 (Rural Govt Model)', 'school', 'Villupuram', now);
      insertTenant.run(tSchool2, 'SANDBOX-SCH-02', 'Sandbox School 2 (Urban Govt Model)', 'school', 'Puducherry', now);
      insertTenant.run(tClinical, 'SANDBOX-CLIN-01', 'GARIMA Clinical Referral Network (Sandbox)', 'clinical', 'Puducherry', now);
      insertTenant.run(tResearch, 'SANDBOX-RES-01', 'SMVMCH Research Coordinating Hub (Sandbox)', 'research', 'Puducherry', now);
      insertTenant.run(tPlatform, 'SANDBOX-OPS-01', 'MIT Platform Operations (Sandbox)', 'platform', 'Puducherry', now);

      // Schools (4-school matrix, synthetic sandbox labels)
      const s1 = 'aaaa1111-1111-4111-8111-111111111101';
      const s2 = 'aaaa1111-1111-4111-8111-111111111102';
      const s3 = 'aaaa1111-1111-4111-8111-111111111103';
      const s4 = 'aaaa1111-1111-4111-8111-111111111104';

      const insertSchool = this.db.prepare(
        `INSERT INTO schools (id, tenant_id, code, name, district, sector, setting, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      insertSchool.run(s1, tSchool1, 'SCH-RG-01', 'Sandbox Rural Govt School (Villupuram)', 'Villupuram', 'government', 'rural', now);
      insertSchool.run(s2, tSchool2, 'SCH-UG-02', 'Sandbox Urban Govt School (Puducherry)', 'Puducherry', 'government', 'urban', now);
      insertSchool.run(s3, tSchool1, 'SCH-RP-03', 'Sandbox Rural Private School (Cuddalore)', 'Cuddalore', 'private', 'rural', now);
      insertSchool.run(s4, tSchool2, 'SCH-UP-04', 'Sandbox Urban Private School (Puducherry)', 'Puducherry', 'private', 'urban', now);

      // Classes
      const c1 = 'cccc1111-1111-4111-8111-111111111101';
      const c2 = 'cccc1111-1111-4111-8111-111111111102';
      this.db.prepare(`INSERT INTO classes (id, tenant_id, school_id, grade, section) VALUES (?, ?, ?, ?, ?)`).run(c1, tSchool1, s1, '9', 'A');
      this.db.prepare(`INSERT INTO classes (id, tenant_id, school_id, grade, section) VALUES (?, ?, ?, ?, ?)`).run(c2, tSchool2, s2, '10', 'A');

      // Users
      const uStudent = 'u0000001-0000-4000-8000-000000000001';
      const uTeacher = 'u0000002-0000-4000-8000-000000000002';
      const uClinician = 'u0000003-0000-4000-8000-000000000003';
      const uResearch = 'u0000004-0000-4000-8000-000000000004';
      const uAdmin = 'u0000005-0000-4000-8000-000000000005';

      const insertUser = this.db.prepare(
        `INSERT INTO users (id, username, email, full_name, password_hash, role, tenant_id, school_id, clinical_team_id, access_scope, mfa_enabled, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      insertUser.run(uStudent, 'student_demo', null, 'Sandbox Student GRM-S1-001', hashPassword('GarimaStudent!2026'), 'STUDENT', tSchool1, s1, null, 'assigned_assessment', 0, now);
      insertUser.run(uTeacher, 'teacher_demo', 'teacher.sandbox@garima.local', 'Sandbox Facilitator (School 1)', hashPassword('GarimaTeacher!2026'), 'TEACHER', tSchool1, s1, null, 'school_delivery_masked', 0, now);
      insertUser.run(uClinician, 'clinician_demo', 'clinician.sandbox@garima.local', 'Sandbox Clinical Reviewer', hashPassword('GarimaClinician!2026'), 'CLINICIAN', tClinical, null, 'JIPMER_DMHP_TEAM', 'assigned_cases', 1, now);
      insertUser.run(uResearch, 'research_demo', 'research.sandbox@garima.local', 'Sandbox Research Coordinator', hashPassword('GarimaResearch!2026'), 'RESEARCH_ADMIN', tResearch, null, null, 'deidentified_research', 1, now);
      insertUser.run(uAdmin, 'admin_demo', 'ops.sandbox@garima.local', 'Sandbox Platform Operations', hashPassword('GarimaAdmin!2026'), 'PLATFORM_ADMIN', tPlatform, null, null, 'ops_no_clinical', 1, now);

      // Clinician assigned to School 1 and School 2 (NOT School 3/4 to demonstrate ABAC scoping!)
      this.db.prepare(`INSERT INTO clinician_school_assignments (clinician_user_id, school_id, tenant_id, assigned_at) VALUES (?, ?, ?, ?)`).run(uClinician, s1, tClinical, now);
      this.db.prepare(`INSERT INTO clinician_school_assignments (clinician_user_id, school_id, tenant_id, assigned_at) VALUES (?, ?, ?, ?)`).run(uClinician, s2, tClinical, now);

      // Student profiles + encrypted identity vault
      const insertStudent = this.db.prepare(
        `INSERT INTO student_profiles (id, student_uid, user_id, tenant_id, school_id, class_id, class_label, sex_category, language_code, consent_status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ta', 'verified', ?)`,
      );
      const insertVault = this.db.prepare(
        `INSERT INTO student_identity_vault (student_uid, encrypted_name_ref, encryption_key_id, custodian_note, destroy_after_date, created_at)
         VALUES (?, ?, 'KMS-LOCAL-SANDBOX-v1', 'Synthetic placeholder — no real student data', '2029-12-31', ?)`,
      );
      const demoStudents = [
        { uid: 'GRM-S1-001', userId: uStudent, tenant: tSchool1, school: s1, classId: c1, label: 'Class 9-A', sex: 'female', vaultLabel: 'Synthetic Student A (School 1)' },
        { uid: 'GRM-S1-002', userId: null, tenant: tSchool1, school: s1, classId: c1, label: 'Class 9-A', sex: 'male', vaultLabel: 'Synthetic Student B (School 1)' },
        { uid: 'GRM-S1-003', userId: null, tenant: tSchool1, school: s1, classId: c1, label: 'Class 9-A', sex: 'female', vaultLabel: 'Synthetic Student C (School 1)' },
        { uid: 'GRM-S2-001', userId: null, tenant: tSchool2, school: s2, classId: c2, label: 'Class 10-A', sex: 'male', vaultLabel: 'Synthetic Student D (School 2)' },
      ];
      for (const st of demoStudents) {
        insertStudent.run(crypto.randomUUID(), st.uid, st.userId, st.tenant, st.school, st.classId, st.label, st.sex, now);
        insertVault.run(st.uid, encryptVaultValue(st.vaultLabel), now);
        this.db.prepare(
          `INSERT INTO school_projection (id, tenant_id, school_id, student_uid, class_label, latest_timepoint, completion_status, masked_alert_active, updated_at)
           VALUES (?, ?, ?, ?, ?, 'baseline', 'pending', 0, ?)`,
        ).run(`${st.school}:${st.uid}`, st.tenant, st.school, st.uid, st.label, now);
      }

      // Courses (4 proposed modules; unvalidated scripts withheld!)
      const insertCourse = this.db.prepare(
        `INSERT INTO courses (id, slug, title, version, summary, facilitator_guide, duration_minutes, cvi_status, published, author_user_id, created_at, updated_at)
         VALUES (?, ?, ?, 1, ?, ?, 45, 'pending_validation', 1, ?, ?, ?)`,
      );
      const modules = [
        ['the-label-game', 'The Label Game', 'Week 1: Recognizing everyday stigma and casual labeling through safe classroom reflection.', 'Facilitator placeholder pending Phase I NGT/CVI validation (I-CVI ≥ 0.78). Establish safe group norms and Peer-Buddy pairing.'],
        ['walk-in-my-shoes', 'Walk in My Shoes', 'Week 2: Building empathy through guided fictional perspective-taking activities.', 'Facilitator placeholder pending Phase I NGT/CVI validation. Keep framing non-clinical and respect student right to pass.'],
        ['myths-vs-facts', 'Myths vs. Facts', 'Week 3: Participatory clarification of common cultural mental health misconceptions.', 'Facilitator placeholder pending Phase I NGT/CVI validation. Link facts to local AFHC/DMHP resources without shaming beliefs.'],
        ['the-helping-hand', 'The Helping Hand', 'Week 4: Translating empathy into safe peer support and formal service navigation.', 'Facilitator placeholder pending Phase I NGT/CVI validation. Reinforce adult/clinician handoff boundaries.'],
      ];
      for (const [slug, title, summary, guide] of modules) {
        const cid = crypto.randomUUID();
        insertCourse.run(cid, slug, title, summary, guide, uClinician, now, now);
        this.db.prepare(`INSERT INTO course_assignments (id, course_id, school_id, tenant_id, assigned_by, assigned_at) VALUES (?, ?, ?, ?, ?, ?)`).run(crypto.randomUUID(), cid, s1, tSchool1, uClinician, now);
        this.db.prepare(`INSERT INTO course_assignments (id, course_id, school_id, tenant_id, assigned_by, assigned_at) VALUES (?, ?, ?, ?, ?, ?)`).run(crypto.randomUUID(), cid, s2, tSchool2, uClinician, now);
      }

      // Instruments
      const insertInst = this.db.prepare(
        `INSERT INTO assessment_templates (code, title, category, version, item_count, time_limit_minutes, scoring_rule_ver, non_diagnostic_notice, items_json, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      );
      for (const inst of INSTRUMENT_TEMPLATES) {
        insertInst.run(
          inst.code,
          inst.title,
          inst.category,
          inst.version,
          inst.items.length,
          inst.time_limit_minutes,
          inst.scoring_rule_ver,
          inst.nonDiagnosticNotice,
          JSON.stringify(inst.items),
        );
      }

      // Assessment windows
      const openDate = new Date(Date.now() - 86400_000 * 7).toISOString();
      const closeDate = new Date(Date.now() + 86400_000 * 120).toISOString();
      for (const code of ['PHQ-9', 'GAD-7', 'Y-PSC', 'RIBS', 'GHSQ']) {
        this.db.prepare(
          `INSERT INTO assessment_windows (id, school_id, tenant_id, instrument_code, timepoint, opens_at, closes_at, active)
           VALUES (?, ?, ?, ?, 'baseline', ?, ?, 1)`,
        ).run(crypto.randomUUID(), s1, tSchool1, code, openDate, closeDate);
      }

      // One synthetic baseline PHQ-9 example demonstrating masked teacher alert vs clinician full review
      const sampleSubId = 'sub-sandbox-001';
      const sampleAnswers = { phq1: 2, phq2: 2, phq3: 2, phq4: 2, phq5: 1, phq6: 2, phq7: 1, phq8: 0, phq9: 0 };
      const scoreEval = evaluateSubmission('PHQ-9', sampleAnswers);
      this.db.prepare(
        `INSERT INTO assessment_submissions (id, idempotency_key, student_uid, tenant_id, school_id, instrument_code, instrument_version, scoring_rule_ver, timepoint, collection_method, answers_json, duration_seconds, conflict_status, submitted_at)
         VALUES (?, 'sandbox-seed-key-001', 'GRM-S1-002', ?, ?, 'PHQ-9', '1.0.0-sandbox', 'PHQ9-TRIAGE-v1.0', 'baseline', 'single_device_rotation', ?, 215, 'none', ?)`,
      ).run(sampleSubId, tSchool1, s1, JSON.stringify(sampleAnswers), now);

      this.db.prepare(
        `INSERT INTO clinical_scores (id, submission_id, student_uid, school_id, instrument_code, scoring_rule_ver, total_score, severity_band, is_red_flag, red_flag_reason, calculated_at)
         VALUES (?, ?, 'GRM-S1-002', ?, 'PHQ-9', 'PHQ9-TRIAGE-v1.0', ?, ?, 1, ?, ?)`,
      ).run(crypto.randomUUID(), sampleSubId, s1, scoreEval.totalScore, scoreEval.severityBand, scoreEval.redFlagReason, now);

      const rfId = 'rf-sandbox-001';
      this.db.prepare(
        `INSERT INTO red_flags (id, submission_id, student_uid, school_id, tenant_id, instrument_code, scoring_rule_ver, severity_level, reason_summary, masked_teacher_prompt, notification_status, status, assigned_clinician_id, referral_node, version, created_at, updated_at)
         VALUES (?, ?, 'GRM-S1-002', ?, ?, 'PHQ-9', 'PHQ9-TRIAGE-v1.0', ?, ?, ?, 'delivered', 'open', ?, 'DMHP_VILLUPURAM', 1, ?, ?)`,
      ).run(
        rfId,
        sampleSubId,
        s1,
        tSchool1,
        scoreEval.severityLevel,
        scoreEval.redFlagReason,
        scoreEval.maskedTeacherPrompt,
        uClinician,
        now,
        now,
      );

      this.db.prepare(
        `INSERT INTO notifications (id, tenant_id, recipient_role, red_flag_id, channel, summary, status, created_at)
         VALUES (?, ?, 'CLINICIAN', ?, 'in_app', 'Synthetic sandbox Red Flag queued for clinical review (GRM-S1-002).', 'delivered', ?)`,
      ).run(crypto.randomUUID(), tClinical, rfId, now);

      this.writeOutbox('AssessmentSubmitted', sampleSubId, tSchool1, {
        submissionId: sampleSubId,
        totalScore: scoreEval.totalScore,
        isRedFlag: true,
        maskedTeacherPrompt: scoreEval.maskedTeacherPrompt,
      });
      this.writeOutbox('RedFlagDetected', rfId, tClinical, { redFlagId: rfId });
      this.recordAudit({
        actorUserId: uAdmin,
        actorRole: 'PLATFORM_ADMIN',
        tenantId: tPlatform,
        action: 'SANDBOX_SEED_INITIALIZED',
        resourceType: 'system',
        metadata: { notice: 'Synthetic non-clinical sandbox fixtures loaded for software verification.' },
      });
    });
    this.flushOutbox();
  }
}
