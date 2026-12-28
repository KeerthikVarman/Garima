import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import crypto from 'node:crypto';
import { DbService, SANDBOX_MFA_CODE } from '../database/db.service';
import {
  AuthTokenPayload,
  GarimaRole,
  encryptVaultValue,
  hashPassword,
  signToken,
  verifyPassword,
} from '../config/security';
import { evaluateSubmission } from './clinical/scoring';

@Injectable()
export class WorkflowService {
  constructor(private readonly dbSvc: DbService) {}

  login(username: string, password: string) {
    const user = this.dbSvc.db
      .prepare(`SELECT * FROM users WHERE username = ? AND status = 'active'`)
      .get(username.trim()) as any;
    if (!user || !verifyPassword(password, user.password_hash)) {
      this.dbSvc.metrics.authFailures += 1;
      this.dbSvc.recordAudit({
        action: 'AUTH_LOGIN_FAILED',
        resourceType: 'auth',
        metadata: { username: username.trim().slice(0, 64) },
      });
      throw new UnauthorizedException('Invalid username or password.');
    }

    const studentRow = this.dbSvc.db
      .prepare(`SELECT student_uid FROM student_profiles WHERE user_id = ?`)
      .get(user.id) as { student_uid: string } | undefined;

    if (user.mfa_enabled) {
      const mfaTicket = signToken(
        {
          user_id: user.id,
          username: user.username,
          full_name: user.full_name,
          role: user.role as GarimaRole,
          tenant_id: user.tenant_id,
          school_id: user.school_id ?? null,
          clinical_team_id: user.clinical_team_id ?? null,
          access_scope: 'mfa_pending',
          student_uid: studentRow?.student_uid ?? null,
        },
        300,
      );
      this.dbSvc.recordAudit({
        actorUserId: user.id,
        actorRole: user.role,
        tenantId: user.tenant_id,
        action: 'AUTH_MFA_CHALLENGED',
        resourceType: 'auth',
      });
      return {
        mfaRequired: true,
        mfaTicket,
        role: user.role,
        hint: 'Local sandbox MFA verification code: 246810',
      };
    }

    const token = signToken({
      user_id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role as GarimaRole,
      tenant_id: user.tenant_id,
      school_id: user.school_id ?? null,
      clinical_team_id: user.clinical_team_id ?? null,
      access_scope: user.access_scope,
      student_uid: studentRow?.student_uid ?? null,
    });
    this.dbSvc.recordAudit({
      actorUserId: user.id,
      actorRole: user.role,
      tenantId: user.tenant_id,
      action: 'AUTH_LOGIN_SUCCESS',
      resourceType: 'auth',
    });
    return { mfaRequired: false, accessToken: token, user: this.safeUserView(user, studentRow?.student_uid ?? null) };
  }

  verifyMfa(pendingUser: AuthTokenPayload, code: string) {
    if (pendingUser.access_scope !== 'mfa_pending') {
      throw new BadRequestException('Invalid MFA challenge token.');
    }
    const expectedCode = process.env.GARIMA_MFA_CODE || SANDBOX_MFA_CODE;
    if (code.trim() !== expectedCode) {
      this.dbSvc.metrics.authFailures += 1;
      throw new UnauthorizedException('Invalid MFA verification code.');
    }
    const user = this.dbSvc.db.prepare(`SELECT * FROM users WHERE id = ?`).get(pendingUser.user_id) as any;
    if (!user) throw new UnauthorizedException('Account not found.');
    const token = signToken({
      user_id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role as GarimaRole,
      tenant_id: user.tenant_id,
      school_id: user.school_id ?? null,
      clinical_team_id: user.clinical_team_id ?? null,
      access_scope: user.access_scope,
      student_uid: null,
    });
    this.dbSvc.recordAudit({
      actorUserId: user.id,
      actorRole: user.role,
      tenantId: user.tenant_id,
      action: 'AUTH_MFA_VERIFIED',
      resourceType: 'auth',
    });
    return { accessToken: token, user: this.safeUserView(user, null) };
  }

  private safeUserView(user: any, studentUid: string | null) {
    return {
      id: user.id,
      username: user.username,
      fullName: user.full_name,
      role: user.role,
      tenantId: user.tenant_id,
      schoolId: user.school_id ?? null,
      clinicalTeamId: user.clinical_team_id ?? null,
      accessScope: user.access_scope,
      studentUid,
    };
  }

  getCourses(user: AuthTokenPayload) {
    if (user.role === 'TEACHER' && user.school_id) {
      return this.dbSvc.db
        .prepare(
          `SELECT c.id, c.slug, c.title, c.version, c.summary, c.facilitator_guide, c.duration_minutes, c.cvi_status, c.published, c.updated_at
           FROM courses c
           JOIN course_assignments ca ON ca.course_id = c.id
           WHERE ca.school_id = ? AND c.published = 1
           ORDER BY c.created_at ASC`,
        )
        .all(user.school_id);
    }
    return this.dbSvc.db
      .prepare(`SELECT id, slug, title, version, summary, facilitator_guide, duration_minutes, cvi_status, published, updated_at FROM courses ORDER BY created_at ASC`)
      .all();
  }

  createCourse(user: AuthTokenPayload, body: { title: string; summary: string; facilitatorGuide: string; durationMinutes?: number; schoolIds?: string[] }) {
    const id = crypto.randomUUID();
    const slug = `${body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString(36)}`;
    const now = new Date().toISOString();
    this.dbSvc.transaction(() => {
      this.dbSvc.db
        .prepare(
          `INSERT INTO courses (id, slug, title, version, summary, facilitator_guide, duration_minutes, cvi_status, published, author_user_id, created_at, updated_at)
           VALUES (?, ?, ?, 1, ?, ?, ?, 'pending_validation', 1, ?, ?, ?)`,
        )
        .run(id, slug, body.title.trim(), body.summary.trim(), body.facilitatorGuide.trim(), Math.min(60, Math.max(15, body.durationMinutes ?? 45)), user.user_id, now, now);

      const targetSchools =
        body.schoolIds && body.schoolIds.length > 0
          ? body.schoolIds
          : (this.dbSvc.db.prepare(`SELECT id FROM schools`).all() as Array<{ id: string }>).map((s) => s.id);

      for (const sid of targetSchools) {
        const sch = this.dbSvc.db.prepare(`SELECT id, tenant_id FROM schools WHERE id = ?`).get(sid) as any;
        if (sch) {
          this.dbSvc.db
            .prepare(`INSERT OR IGNORE INTO course_assignments (id, course_id, school_id, tenant_id, assigned_by, assigned_at) VALUES (?, ?, ?, ?, ?, ?)`)
            .run(crypto.randomUUID(), id, sch.id, sch.tenant_id, user.user_id, now);
        }
      }
      this.dbSvc.writeOutbox('CoursePublished', id, user.tenant_id, { courseId: id, title: body.title });
      this.dbSvc.recordAudit({
        actorUserId: user.user_id,
        actorRole: user.role,
        tenantId: user.tenant_id,
        action: 'COURSE_PUBLISHED',
        resourceType: 'course',
        resourceId: id,
      });
    });
    this.dbSvc.flushOutbox();
    return this.dbSvc.db.prepare(`SELECT * FROM courses WHERE id = ?`).get(id);
  }

  // Strictly masked projection for teachers — zero clinical scores, item answers, or notes!
  getTeacherProjection(user: AuthTokenPayload) {
    if (!user.school_id) throw new ForbiddenException('Teacher account has no assigned school tenant.');
    const school = this.dbSvc.db.prepare(`SELECT id, code, name, district, sector, setting FROM schools WHERE id = ?`).get(user.school_id);
    const roster = this.dbSvc.db
      .prepare(
        `SELECT student_uid, class_label, latest_timepoint, completion_status, masked_alert_active, masked_alert_message, referral_stage_label, updated_at
         FROM school_projection
         WHERE school_id = ? AND tenant_id = ?
         ORDER BY student_uid ASC`,
      )
      .all(user.school_id, user.tenant_id);

    const maskedAlerts = this.dbSvc.db
      .prepare(
        `SELECT rf.id, rf.student_uid, rf.masked_teacher_prompt, rf.status, sp.referral_stage_label, rf.updated_at
         FROM red_flags rf
         LEFT JOIN school_projection sp ON sp.school_id = rf.school_id AND sp.student_uid = rf.student_uid
         WHERE rf.school_id = ? AND rf.tenant_id = ?
         ORDER BY rf.created_at DESC`,
      )
      .all(user.school_id, user.tenant_id);

    const deliveryLogs = this.dbSvc.db
      .prepare(
        `SELECT dl.id, c.title AS course_title, dl.class_label, dl.attendance_count, dl.session_minutes, dl.notes, dl.delivered_at
         FROM delivery_logs dl
         JOIN courses c ON c.id = dl.course_id
         WHERE dl.school_id = ?
         ORDER BY dl.delivered_at DESC`,
      )
      .all(user.school_id);

    const courses = this.getCourses(user);
    return {
      school,
      courses,
      roster,
      maskedAlerts,
      deliveryLogs,
      privacyNotice: 'Clinical scores, item-level responses, and clinician notes are strictly withheld from the School Projection.',
    };
  }

  logDelivery(user: AuthTokenPayload, body: { courseId: string; classLabel: string; attendanceCount: number; sessionMinutes: number; notes?: string }) {
    if (!user.school_id) throw new ForbiddenException('Teacher account has no assigned school.');
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.dbSvc.transaction(() => {
      this.dbSvc.db
        .prepare(
          `INSERT INTO delivery_logs (id, course_id, school_id, tenant_id, teacher_user_id, class_label, attendance_count, session_minutes, notes, delivered_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          id,
          body.courseId,
          user.school_id,
          user.tenant_id,
          user.user_id,
          body.classLabel.trim(),
          Math.max(0, body.attendanceCount),
          Math.min(60, Math.max(1, body.sessionMinutes)),
          body.notes?.trim() ?? null,
          now,
        );
      this.dbSvc.writeOutbox('ModuleDelivered', id, user.tenant_id, { deliveryLogId: id, courseId: body.courseId, schoolId: user.school_id });
      this.dbSvc.recordAudit({
        actorUserId: user.user_id,
        actorRole: user.role,
        tenantId: user.tenant_id,
        action: 'MODULE_DELIVERED',
        resourceType: 'delivery_log',
        resourceId: id,
      });
    });
    this.dbSvc.flushOutbox();
    return { id, recordedAt: now };
  }

  teacherInitiateFollowUp(user: AuthTokenPayload, redFlagId: string) {
    if (!user.school_id) throw new ForbiddenException('Teacher account has no assigned school.');
    const rf = this.dbSvc.db
      .prepare(`SELECT id, school_id, tenant_id, status, version FROM red_flags WHERE id = ?`)
      .get(redFlagId) as any;
    if (!rf) throw new NotFoundException('Alert not found.');
    if (rf.school_id !== user.school_id || rf.tenant_id !== user.tenant_id) {
      throw new ForbiddenException('Cross-school alert access denied.');
    }
    const nextStatus = rf.status === 'open' ? 'follow_up_initiated' : rf.status;
    const now = new Date().toISOString();
    this.dbSvc.transaction(() => {
      this.dbSvc.db
        .prepare(`UPDATE red_flags SET status = ?, version = version + 1, updated_at = ? WHERE id = ?`)
        .run(nextStatus, now, rf.id);
      this.dbSvc.db
        .prepare(
          `INSERT INTO counselling_actions (id, red_flag_id, actor_user_id, actor_role, action_type, clinical_note, previous_status, new_status, created_at)
           VALUES (?, ?, ?, ?, 'teacher_follow_up_initiated', NULL, ?, ?, ?)`,
        )
        .run(crypto.randomUUID(), rf.id, user.user_id, user.role, rf.status, nextStatus, now);
      this.dbSvc.writeOutbox('CounsellingInitiated', rf.id, rf.tenant_id, { redFlagId: rf.id });
      this.dbSvc.recordAudit({
        actorUserId: user.user_id,
        actorRole: user.role,
        tenantId: user.tenant_id,
        action: 'TEACHER_FOLLOW_UP_INITIATED',
        resourceType: 'red_flag',
        resourceId: rf.id,
      });
    });
    this.dbSvc.flushOutbox();
    return { id: rf.id, status: nextStatus, message: 'Confidential follow-up initiated and routed to assigned clinical team.' };
  }

  getAssessmentPackages(user: AuthTokenPayload) {
    const templates = this.dbSvc.db
      .prepare(`SELECT code, title, category, version, item_count, time_limit_minutes, scoring_rule_ver, non_diagnostic_notice, items_json FROM assessment_templates WHERE active = 1`)
      .all() as any[];

    const assignedStudents =
      user.role === 'STUDENT' && user.student_uid
        ? [user.student_uid]
        : user.role === 'TEACHER' && user.school_id
          ? (this.dbSvc.db.prepare(`SELECT student_uid FROM student_profiles WHERE school_id = ? ORDER BY student_uid`).all(user.school_id) as Array<{ student_uid: string }>).map((r) => r.student_uid)
          : (this.dbSvc.db.prepare(`SELECT student_uid FROM student_profiles ORDER BY student_uid`).all() as Array<{ student_uid: string }>).map((r) => r.student_uid);

    return {
      studentUids: assignedStudents,
      packages: templates.map((t) => ({
        code: t.code,
        title: t.title,
        category: t.category,
        version: t.version,
        itemCount: t.item_count,
        timeLimitMinutes: t.time_limit_minutes,
        scoringRuleVer: t.scoring_rule_ver,
        nonDiagnosticNotice: t.non_diagnostic_notice,
        items: JSON.parse(t.items_json),
      })),
    };
  }

  ingestSyncBatch(
    user: AuthTokenPayload,
    submissions: Array<{
      idempotencyKey: string;
      studentUid: string;
      instrumentCode: string;
      timepoint: 'baseline' | 'month_3' | 'month_6';
      collectionMethod: 'digital_self' | 'single_device_rotation' | 'paper_manual_entry' | 'triage_mini_form';
      answers: Record<string, number>;
      durationSeconds?: number;
      simulateNotificationFailure?: boolean;
      encryptedEnvelopeMeta?: { algorithm: string; payloadHash: string; ivLength?: number };
    }>,
  ) {
    const receipts: Array<Record<string, unknown>> = [];
    for (const sub of submissions) {
      if (user.role === 'STUDENT' && user.student_uid && sub.studentUid !== user.student_uid) {
        throw new ForbiddenException('Students may submit assessments only for their own assigned UID.');
      }

      const student = this.dbSvc.db
        .prepare(`SELECT * FROM student_profiles WHERE student_uid = ?`)
        .get(sub.studentUid) as any;
      if (!student) {
        receipts.push({ idempotencyKey: sub.idempotencyKey, status: 'rejected', error: 'Unknown student UID' });
        continue;
      }
      if (user.role === 'TEACHER' && user.school_id && student.school_id !== user.school_id) {
        throw new ForbiddenException('Cross-school submission denied.');
      }

      // 1. Idempotency check — retry returns original server receipt!
      const existingReceipt = this.dbSvc.db
        .prepare(`SELECT * FROM sync_receipts WHERE idempotency_key = ?`)
        .get(sub.idempotencyKey) as any;
      if (existingReceipt) {
        this.dbSvc.metrics.submissionsDuplicated += 1;
        receipts.push({
          idempotencyKey: sub.idempotencyKey,
          serverReceiptId: existingReceipt.server_receipt_id,
          submissionId: existingReceipt.submission_id,
          status: 'duplicate_returned',
          receivedAt: existingReceipt.received_at,
        });
        continue;
      }

      const template = this.dbSvc.db
        .prepare(`SELECT * FROM assessment_templates WHERE code = ?`)
        .get(sub.instrumentCode) as any;
      if (!template) {
        receipts.push({ idempotencyKey: sub.idempotencyKey, status: 'rejected', error: 'Unknown instrument code' });
        continue;
      }
      const items = JSON.parse(template.items_json) as Array<{ id: string }>;
      // Required-answer completeness check (no skipped items allowed)
      const missingItems = items.filter((item) => sub.answers[item.id] === undefined || sub.answers[item.id] === null);
      if (missingItems.length > 0 && sub.collectionMethod !== 'triage_mini_form') {
        receipts.push({
          idempotencyKey: sub.idempotencyKey,
          status: 'rejected',
          error: `Incomplete assessment: missing ${missingItems.length} required item(s).`,
        });
        continue;
      }

      // 2. Duplicate UID + instrument + timepoint conflict detection (never silently overwrite!)
      const priorForWave = this.dbSvc.db
        .prepare(
          `SELECT id, collection_method FROM assessment_submissions
           WHERE student_uid = ? AND instrument_code = ? AND timepoint = ? AND conflict_status = 'none'`,
        )
        .get(sub.studentUid, sub.instrumentCode, sub.timepoint) as { id: string; collection_method: string } | undefined;

      const now = new Date().toISOString();
      const submissionId = crypto.randomUUID();
      const receiptId = `RCP-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

      if (priorForWave) {
        const conflictType =
          priorForWave.collection_method !== sub.collectionMethod
            ? 'quarantined_mode_conflict'
            : 'quarantined_duplicate';

        this.dbSvc.transaction(() => {
          this.dbSvc.db
            .prepare(
              `INSERT INTO assessment_submissions (id, idempotency_key, student_uid, tenant_id, school_id, instrument_code, instrument_version, scoring_rule_ver, timepoint, collection_method, answers_json, duration_seconds, conflict_status, submitted_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            )
            .run(
              submissionId,
              sub.idempotencyKey,
              student.student_uid,
              student.tenant_id,
              student.school_id,
              template.code,
              template.version,
              template.scoring_rule_ver,
              sub.timepoint,
              sub.collectionMethod,
              JSON.stringify(sub.answers),
              sub.durationSeconds ?? null,
              conflictType,
              now,
            );
          this.dbSvc.db
            .prepare(
              `INSERT INTO sync_receipts (server_receipt_id, idempotency_key, submission_id, student_uid, status, received_at)
               VALUES (?, ?, ?, ?, 'quarantined_conflict', ?)`,
            )
            .run(receiptId, sub.idempotencyKey, submissionId, student.student_uid, now);
          this.dbSvc.recordAudit({
            actorUserId: user.user_id,
            actorRole: user.role,
            tenantId: student.tenant_id,
            action: 'SUBMISSION_CONFLICT_QUARANTINED',
            resourceType: 'assessment_submission',
            resourceId: submissionId,
            metadata: { conflictType, priorSubmissionId: priorForWave.id },
          });
        });
        this.dbSvc.metrics.submissionsQuarantined += 1;
        receipts.push({
          idempotencyKey: sub.idempotencyKey,
          serverReceiptId: receiptId,
          submissionId,
          status: 'quarantined_conflict',
          conflictType,
          receivedAt: now,
        });
        continue;
      }

      // 3. Normal canonical accept + deterministic scoring + optional Red Flag + transactional outbox
      const scoreEval = evaluateSubmission(template.code, sub.answers);
      let createdRedFlagId: string | null = null;
      let notificationStatus: 'delivered' | 'failed' = sub.simulateNotificationFailure ? 'failed' : 'delivered';

      this.dbSvc.transaction(() => {
        this.dbSvc.db
          .prepare(
            `INSERT INTO assessment_submissions (id, idempotency_key, student_uid, tenant_id, school_id, instrument_code, instrument_version, scoring_rule_ver, timepoint, collection_method, answers_json, duration_seconds, conflict_status, submitted_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'none', ?)`,
          )
          .run(
            submissionId,
            sub.idempotencyKey,
            student.student_uid,
            student.tenant_id,
            student.school_id,
            template.code,
            template.version,
            template.scoring_rule_ver,
            sub.timepoint,
            sub.collectionMethod,
            JSON.stringify(sub.answers),
            sub.durationSeconds ?? null,
            now,
          );

        this.dbSvc.db
          .prepare(
            `INSERT INTO clinical_scores (id, submission_id, student_uid, school_id, instrument_code, scoring_rule_ver, total_score, severity_band, is_red_flag, red_flag_reason, calculated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            crypto.randomUUID(),
            submissionId,
            student.student_uid,
            student.school_id,
            template.code,
            template.scoring_rule_ver,
            scoreEval.totalScore,
            scoreEval.severityBand,
            scoreEval.isRedFlag ? 1 : 0,
            scoreEval.redFlagReason,
            now,
          );

        this.dbSvc.db
          .prepare(
            `INSERT INTO sync_receipts (server_receipt_id, idempotency_key, submission_id, student_uid, status, received_at)
             VALUES (?, ?, ?, ?, 'accepted', ?)`,
          )
          .run(receiptId, sub.idempotencyKey, submissionId, student.student_uid, now);

        this.dbSvc.writeOutbox('AssessmentSubmitted', submissionId, student.tenant_id, {
          submissionId,
          totalScore: scoreEval.totalScore,
          isRedFlag: scoreEval.isRedFlag,
          maskedTeacherPrompt: scoreEval.maskedTeacherPrompt,
        });

        this.dbSvc.writeOutbox('ScoreCalculated', submissionId, student.tenant_id, {
          submissionId,
          instrumentCode: template.code,
          totalScore: scoreEval.totalScore,
        });

        if (scoreEval.isRedFlag && scoreEval.severityLevel) {
          createdRedFlagId = crypto.randomUUID();
          const assignedClinician = this.dbSvc.db
            .prepare(`SELECT clinician_user_id FROM clinician_school_assignments WHERE school_id = ? LIMIT 1`)
            .get(student.school_id) as { clinician_user_id: string } | undefined;

          this.dbSvc.db
            .prepare(
              `INSERT INTO red_flags (id, submission_id, student_uid, school_id, tenant_id, instrument_code, scoring_rule_ver, severity_level, reason_summary, masked_teacher_prompt, notification_status, status, assigned_clinician_id, referral_node, version, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, 'DMHP_VILLUPURAM', 1, ?, ?)`,
            )
            .run(
              createdRedFlagId,
              submissionId,
              student.student_uid,
              student.school_id,
              student.tenant_id,
              template.code,
              template.scoring_rule_ver,
              scoreEval.severityLevel,
              scoreEval.redFlagReason,
              scoreEval.maskedTeacherPrompt,
              notificationStatus,
              assignedClinician?.clinician_user_id ?? null,
              now,
              now,
            );

          this.dbSvc.db
            .prepare(
              `INSERT INTO notifications (id, tenant_id, recipient_role, red_flag_id, channel, summary, status, created_at)
               VALUES (?, ?, 'CLINICIAN', ?, 'in_app', ?, ?, ?)`,
            )
            .run(
              crypto.randomUUID(),
              student.tenant_id,
              createdRedFlagId,
              notificationStatus === 'failed'
                ? `DELIVERY FAILED — Red Flag remains OPEN in dashboard (${student.student_uid}).`
                : `Red Flag alert created for assigned clinical review (${student.student_uid}).`,
              notificationStatus,
              now,
            );

          this.dbSvc.writeOutbox('RedFlagDetected', createdRedFlagId, student.tenant_id, {
            redFlagId: createdRedFlagId,
            notificationStatus,
          });
          this.dbSvc.metrics.redFlagsCreated += 1;
          if (notificationStatus === 'failed') {
            this.dbSvc.metrics.notificationFailures += 1;
          }
        }

        this.dbSvc.recordAudit({
          actorUserId: user.user_id,
          actorRole: user.role,
          tenantId: student.tenant_id,
          action: 'ASSESSMENT_SUBMITTED',
          resourceType: 'assessment_submission',
          resourceId: submissionId,
          metadata: {
            instrumentCode: template.code,
            collectionMethod: sub.collectionMethod,
            redFlagTriggered: scoreEval.isRedFlag,
            encryptedEnvelope: sub.encryptedEnvelopeMeta ?? null,
          },
        });
      });

      this.dbSvc.flushOutbox();
      this.dbSvc.metrics.submissionsAccepted += 1;

      // Return receipt WITHOUT leaking clinical scores to student or teacher!
      receipts.push({
        idempotencyKey: sub.idempotencyKey,
        serverReceiptId: receiptId,
        submissionId,
        status: 'accepted',
        receivedAt: now,
        redFlagWorkflowActive: scoreEval.isRedFlag && user.role === 'CLINICIAN',
        notificationStatus: user.role === 'CLINICIAN' ? notificationStatus : undefined,
      });
    }
    return { receipts };
  }

  getClinicianCases(user: AuthTokenPayload) {
    // Only assigned schools are visible to this clinician (ABAC enforcement!)
    const cases = this.dbSvc.db
      .prepare(
        `SELECT cp.*, rf.version, rf.scoring_rule_ver, rf.severity_level, sc.name AS school_name, sc.code AS school_code
         FROM clinician_projection cp
         JOIN clinician_school_assignments csa ON csa.school_id = cp.school_id
         JOIN red_flags rf ON rf.id = cp.red_flag_id
         JOIN schools sc ON sc.id = cp.school_id
         WHERE csa.clinician_user_id = ?
         ORDER BY cp.updated_at DESC`,
      )
      .all(user.user_id) as any[];

    const caseIds = cases.map((c) => c.red_flag_id);
    const actionsByFlag = new Map<string, any[]>();
    if (caseIds.length > 0) {
      const actions = this.dbSvc.db
        .prepare(
          `SELECT id, red_flag_id, actor_role, action_type, clinical_note, previous_status, new_status, created_at
           FROM counselling_actions
           ORDER BY created_at DESC`,
        )
        .all() as any[];
      for (const a of actions) {
        if (!actionsByFlag.has(a.red_flag_id)) actionsByFlag.set(a.red_flag_id, []);
        actionsByFlag.get(a.red_flag_id)!.push(a);
      }
    }

    this.dbSvc.recordAudit({
      actorUserId: user.user_id,
      actorRole: user.role,
      tenantId: user.tenant_id,
      action: 'CLINICIAN_CASES_READ',
      resourceType: 'clinician_projection',
      metadata: { count: cases.length },
    });

    return {
      cases: cases.map((c) => ({
        ...c,
        item_responses: c.item_responses_json ? JSON.parse(c.item_responses_json) : {},
        item_responses_json: undefined,
        actions: actionsByFlag.get(c.red_flag_id) ?? [],
      })),
      safetyNotice: 'Screening scores require qualified clinical evaluation. This platform never autonomously diagnoses or closes referrals.',
    };
  }

  recordClinicianAction(
    user: AuthTokenPayload,
    redFlagId: string,
    body: {
      expectedVersion: number;
      newStatus: 'open' | 'follow_up_initiated' | 'referred' | 'in_review' | 'resolved_by_clinician';
      referralNode?: 'DMHP_VILLUPURAM' | 'JIPMER_PUDUCHERRY' | 'SMVMCH_CAP';
      clinicalNote?: string;
    },
  ) {
    const rf = this.dbSvc.db.prepare(`SELECT * FROM red_flags WHERE id = ?`).get(redFlagId) as any;
    if (!rf) throw new NotFoundException('Red Flag case not found.');

    const assigned = this.dbSvc.db
      .prepare(`SELECT 1 FROM clinician_school_assignments WHERE clinician_user_id = ? AND school_id = ?`)
      .get(user.user_id, rf.school_id);
    if (!assigned) throw new ForbiddenException('Clinician is not assigned to this school.');

    if (rf.version !== body.expectedVersion) {
      throw new ConflictException(
        `Optimistic concurrency conflict: expected version ${body.expectedVersion}, current version is ${rf.version}. Refresh before retrying.`,
      );
    }

    const now = new Date().toISOString();
    this.dbSvc.transaction(() => {
      this.dbSvc.db
        .prepare(
          `UPDATE red_flags SET status = ?, referral_node = COALESCE(?, referral_node), assigned_clinician_id = ?, version = version + 1, updated_at = ?
           WHERE id = ? AND version = ?`,
        )
        .run(body.newStatus, body.referralNode ?? null, user.user_id, now, rf.id, body.expectedVersion);

      this.dbSvc.db
        .prepare(
          `INSERT INTO counselling_actions (id, red_flag_id, actor_user_id, actor_role, action_type, clinical_note, previous_status, new_status, created_at)
           VALUES (?, ?, ?, ?, 'clinician_review', ?, ?, ?, ?)`,
        )
        .run(
          crypto.randomUUID(),
          rf.id,
          user.user_id,
          user.role,
          body.clinicalNote?.trim() ?? null,
          rf.status,
          body.newStatus,
          now,
        );

      this.dbSvc.writeOutbox('ReferralStatusUpdated', rf.id, rf.tenant_id, { redFlagId: rf.id, newStatus: body.newStatus });
      this.dbSvc.recordAudit({
        actorUserId: user.user_id,
        actorRole: user.role,
        tenantId: user.tenant_id,
        action: 'REFERRAL_STATUS_UPDATED',
        resourceType: 'red_flag',
        resourceId: rf.id,
        metadata: { previousStatus: rf.status, newStatus: body.newStatus, referralNode: body.referralNode ?? rf.referral_node },
      });
    });
    this.dbSvc.flushOutbox();
    const updated = this.dbSvc.db.prepare(`SELECT id, status, referral_node, version, updated_at FROM red_flags WHERE id = ?`).get(rf.id);
    return updated;
  }

  getAdminOverview(user: AuthTokenPayload) {
    const schools = this.dbSvc.db.prepare(`SELECT id, tenant_id, code, name, district, sector, setting, status, created_at FROM schools ORDER BY code`).all();
    const studentCount = (this.dbSvc.db.prepare(`SELECT COUNT(*) AS c FROM student_profiles`).get() as any).c;
    const conflictCount = (this.dbSvc.db.prepare(`SELECT COUNT(*) AS c FROM assessment_submissions WHERE conflict_status != 'none'`).get() as any).c;
    const receiptCount = (this.dbSvc.db.prepare(`SELECT COUNT(*) AS c FROM sync_receipts`).get() as any).c;
    const notificationFailures = (this.dbSvc.db.prepare(`SELECT COUNT(*) AS c FROM notifications WHERE status = 'failed'`).get() as any).c;
    const users =
      user.role === 'PLATFORM_ADMIN'
        ? this.dbSvc.db.prepare(`SELECT id, username, full_name, role, tenant_id, access_scope, mfa_enabled, status FROM users ORDER BY username`).all()
        : [];
    const students =
      user.role === 'RESEARCH_ADMIN'
        ? this.dbSvc.db
            .prepare(`SELECT sp.student_uid, sp.class_label, sp.sex_category, sp.language_code, sp.consent_status, sc.code AS school_code FROM student_profiles sp JOIN schools sc ON sc.id = sp.school_id ORDER BY sp.student_uid`)
            .all()
        : [];

    return {
      schools,
      users,
      students,
      counts: { schools: schools.length, students: studentCount, syncReceipts: receiptCount, quarantinedConflicts: conflictCount, notificationFailures },
      privacyNotice:
        user.role === 'PLATFORM_ADMIN'
          ? 'Technical administrators have NO default access to clinical scores, item responses, or counselling notes.'
          : 'Research Admin views de-identified UIDs only; encrypted identity vault mappings are stored separately.',
    };
  }

  onboardSchool(user: AuthTokenPayload, body: { code: string; name: string; district: string; sector: 'government' | 'private'; setting: 'rural' | 'urban' }) {
    const now = new Date().toISOString();
    const tenantId = crypto.randomUUID();
    const schoolId = crypto.randomUUID();
    this.dbSvc.transaction(() => {
      this.dbSvc.db
        .prepare(`INSERT INTO tenants (id, code, name, tenant_type, district, created_at) VALUES (?, ?, ?, 'school', ?, ?)`)
        .run(tenantId, `T-${body.code.toUpperCase()}`, body.name.trim(), body.district.trim(), now);
      this.dbSvc.db
        .prepare(`INSERT INTO schools (id, tenant_id, code, name, district, sector, setting, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(schoolId, tenantId, body.code.toUpperCase().trim(), body.name.trim(), body.district.trim(), body.sector, body.setting, now);
      this.dbSvc.recordAudit({
        actorUserId: user.user_id,
        actorRole: user.role,
        tenantId: user.tenant_id,
        action: 'SCHOOL_ONBOARDED',
        resourceType: 'school',
        resourceId: schoolId,
        metadata: { code: body.code.toUpperCase() },
      });
    });
    return { id: schoolId, tenantId, code: body.code.toUpperCase(), name: body.name.trim() };
  }

  generateStudentUid(user: AuthTokenPayload, body: { schoolId: string; classLabel: string; sexCategory: string; identityReference: string }) {
    const school = this.dbSvc.db.prepare(`SELECT id, tenant_id, code FROM schools WHERE id = ?`).get(body.schoolId) as any;
    if (!school) throw new NotFoundException('School not found.');
    const uid = `GRM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    this.dbSvc.transaction(() => {
      this.dbSvc.db
        .prepare(
          `INSERT INTO student_profiles (id, student_uid, tenant_id, school_id, class_label, sex_category, language_code, consent_status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 'ta', 'verified', ?)`,
        )
        .run(crypto.randomUUID(), uid, school.tenant_id, school.id, body.classLabel.trim(), body.sexCategory || 'unspecified', now);
      this.dbSvc.db
        .prepare(
          `INSERT INTO student_identity_vault (student_uid, encrypted_name_ref, encryption_key_id, custodian_note, destroy_after_date, created_at)
           VALUES (?, ?, 'KMS-LOCAL-SANDBOX-v1', 'Encrypted separately from operational/research datasets', '2029-12-31', ?)`,
        )
        .run(uid, encryptVaultValue(body.identityReference.trim()), now);
      this.dbSvc.db
        .prepare(
          `INSERT INTO school_projection (id, tenant_id, school_id, student_uid, class_label, latest_timepoint, completion_status, masked_alert_active, updated_at)
           VALUES (?, ?, ?, ?, ?, 'baseline', 'pending', 0, ?)`,
        )
        .run(`${school.id}:${uid}`, school.tenant_id, school.id, uid, body.classLabel.trim(), now);
      this.dbSvc.recordAudit({
        actorUserId: user.user_id,
        actorRole: user.role,
        tenantId: user.tenant_id,
        action: 'STUDENT_UID_GENERATED',
        resourceType: 'student_identity_vault',
        resourceId: uid,
      });
    });
    return { studentUid: uid, schoolCode: school.code, encryptedVaultStored: true };
  }

  getReportsSummary() {
    const byInstrument = this.dbSvc.db
      .prepare(`SELECT instrument_code, timepoint, COUNT(*) AS submissions, SUM(red_flag_triggered) AS red_flags FROM research_projection GROUP BY instrument_code, timepoint ORDER BY instrument_code`)
      .all();
    const byMethod = this.dbSvc.db
      .prepare(`SELECT collection_method, COUNT(*) AS count FROM research_projection GROUP BY collection_method`)
      .all();
    const quarantined = (this.dbSvc.db.prepare(`SELECT COUNT(*) AS c FROM assessment_submissions WHERE conflict_status != 'none'`).get() as any).c;
    const totalSubmissions = (this.dbSvc.db.prepare(`SELECT COUNT(*) AS c FROM research_projection`).get() as any).c;
    const totalRedFlags = (this.dbSvc.db.prepare(`SELECT COUNT(*) AS c FROM research_projection WHERE red_flag_triggered = 1`).get() as any).c;
    return {
      isSandboxData: true,
      disclaimer: 'SYNTHETIC SOFTWARE SANDBOX DATA ONLY — not actual clinical research outcomes.',
      totalSubmissions,
      totalRedFlags,
      quarantinedConflicts: quarantined,
      byInstrument,
      byMethod,
    };
  }

  exportDeidentified(user: AuthTokenPayload, format: 'json' | 'csv' = 'json') {
    const rows = this.dbSvc.db
      .prepare(
        `SELECT submission_id, school_code, student_uid, sex_category, instrument_code, timepoint, collection_method, total_score, red_flag_triggered, scoring_rule_ver, submitted_at
         FROM research_projection
         ORDER BY submitted_at DESC`,
      )
      .all() as any[];

    this.dbSvc.metrics.exportsGenerated += 1;
    this.dbSvc.recordAudit({
      actorUserId: user.user_id,
      actorRole: user.role,
      tenantId: user.tenant_id,
      action: 'DEIDENTIFIED_EXPORT_GENERATED',
      resourceType: 'research_projection',
      metadata: { format, rowCount: rows.length },
    });

    if (format === 'csv') {
      const headers = ['submission_id', 'school_code', 'student_uid', 'sex_category', 'instrument_code', 'timepoint', 'collection_method', 'total_score', 'red_flag_triggered', 'scoring_rule_ver', 'submitted_at'];
      const csv = [
        headers.join(','),
        ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')),
      ].join('\n');
      return { format: 'csv', filename: 'garima_deidentified_sandbox.csv', content: csv };
    }
    return { format: 'json', filename: 'garima_deidentified_sandbox.json', rows, disclaimer: 'De-identified synthetic sandbox dataset — names, contact details, and clinical notes excluded.' };
  }

  getAuditEvents() {
    return this.dbSvc.db
      .prepare(`SELECT id, actor_user_id, actor_role, tenant_id, action, resource_type, resource_id, metadata_json, occurred_at FROM audit_events ORDER BY occurred_at DESC LIMIT 100`)
      .all();
  }

  createContactInquiry(body: { name: string; email: string; institution?: string; topic: string; message: string }) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.dbSvc.db
      .prepare(`INSERT INTO contact_inquiries (id, name, email, institution, topic, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(id, body.name.trim(), body.email.trim(), body.institution?.trim() ?? null, body.topic.trim(), body.message.trim(), now);
    this.dbSvc.recordAudit({
      action: 'CONTACT_INQUIRY_SUBMITTED',
      resourceType: 'contact_inquiry',
      resourceId: id,
    });
    return { id, status: 'received', createdAt: now };
  }

  listGalleryPhotos() {
    return this.dbSvc.db
      .prepare(
        `SELECT id, title, category, location, event_date AS eventDate, description, mime_type AS mimeType, image_data_url AS imageDataUrl, created_at AS createdAt
         FROM gallery_photos
         ORDER BY created_at DESC`,
      )
      .all();
  }

  addGalleryPhoto(body: {
    title: string;
    category: string;
    location?: string;
    eventDate?: string;
    description: string;
    imageDataUrl: string;
  }) {
    const match = body.imageDataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      throw new BadRequestException('Only PNG, JPEG, or WebP images are allowed.');
    }
    const mimeType = match[1];
    const base64Body = match[2];
    const byteLength = Math.floor((base64Body.length * 3) / 4);
    if (byteLength > 5 * 1024 * 1024) {
      throw new BadRequestException('Image file must be 5 MB or smaller.');
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.dbSvc.db
      .prepare(
        `INSERT INTO gallery_photos (id, title, category, location, event_date, description, mime_type, image_data_url, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        body.title.trim(),
        body.category.trim(),
        body.location?.trim() || null,
        body.eventDate?.trim() || null,
        body.description.trim(),
        mimeType,
        body.imageDataUrl,
        now,
      );
    this.dbSvc.recordAudit({
      action: 'GALLERY_PHOTO_ADDED',
      resourceType: 'gallery_photo',
      resourceId: id,
      metadata: { category: body.category.trim(), mimeType },
    });
    return {
      id,
      title: body.title.trim(),
      category: body.category.trim(),
      location: body.location?.trim() || null,
      eventDate: body.eventDate?.trim() || null,
      description: body.description.trim(),
      mimeType,
      imageDataUrl: body.imageDataUrl,
      createdAt: now,
    };
  }

  deleteGalleryPhoto(id: string) {
    const existing = this.dbSvc.db.prepare(`SELECT id FROM gallery_photos WHERE id = ?`).get(id);
    if (!existing) throw new NotFoundException('Photo not found.');
    this.dbSvc.db.prepare(`DELETE FROM gallery_photos WHERE id = ?`).run(id);
    this.dbSvc.recordAudit({
      action: 'GALLERY_PHOTO_DELETED',
      resourceType: 'gallery_photo',
      resourceId: id,
    });
    return { deleted: true, id };
  }

  // Helper to create test users programmatically in tests if needed
  createTestPasswordHash(raw: string): string {
    return hashPassword(raw);
  }
}
