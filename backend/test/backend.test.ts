import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { DbService } from '../src/database/db.service';
import { WorkflowService } from '../src/modules/workflow.service';
import { evaluateSubmission } from '../src/modules/clinical/scoring';
import { verifyToken } from '../src/config/security';

describe('GARIMA Backend Core, Security Isolation & Offline Sync', () => {
  let dbSvc: DbService;
  let workflow: WorkflowService;

  before(() => {
    dbSvc = new DbService();
    dbSvc.init(':memory:');
    workflow = new WorkflowService(dbSvc);
  });

  it('deterministically evaluates PHQ-9, GAD-7, Y-PSC, and research scales without AI diagnosis', () => {
    const low = evaluateSubmission('PHQ-9', { phq1: 0, phq2: 1, phq3: 0, phq4: 1, phq5: 0, phq6: 0, phq7: 0, phq8: 0, phq9: 0 });
    assert.equal(low.isRedFlag, false);
    assert.equal(low.totalScore, 2);

    const item9 = evaluateSubmission('PHQ-9', { phq1: 0, phq2: 0, phq3: 0, phq4: 0, phq5: 0, phq6: 0, phq7: 0, phq8: 0, phq9: 1 });
    assert.equal(item9.isRedFlag, true);
    assert.equal(item9.severityLevel, 'acute');

    const gadHigh = evaluateSubmission('GAD-7', { gad1: 2, gad2: 2, gad3: 2, gad4: 2, gad5: 2, gad6: 1, gad7: 1 });
    assert.equal(gadHigh.isRedFlag, true);
    assert.equal(gadHigh.severityLevel, 'elevated');

    const ribs = evaluateSubmission('RIBS', { ribs1: 4, ribs2: 5, ribs3: 4, ribs4: 3 });
    assert.equal(ribs.isRedFlag, false);
    assert.equal(ribs.totalScore, 4);
  });

  it('authenticates adult users with MFA challenge and enforces student direct login', () => {
    const clinChallenge = workflow.login('clinician_demo', 'GarimaClinician!2026');
    assert.equal(clinChallenge.mfaRequired, true);
    const pendingPayload = verifyToken(clinChallenge.mfaTicket!);
    assert.ok(pendingPayload);
    assert.equal(pendingPayload.access_scope, 'mfa_pending');

    assert.throws(() => workflow.verifyMfa(pendingPayload, '000000'), /Invalid MFA/);
    const clinAuthed = workflow.verifyMfa(pendingPayload, '246810');
    assert.ok(clinAuthed.accessToken);

    const studAuthed = workflow.login('student_demo', 'GarimaStudent!2026');
    assert.equal(studAuthed.mfaRequired, false);
    assert.equal(studAuthed.user?.studentUid, 'GRM-S1-001');
  });

  it('strictly masks clinical scores, item responses, and notes from teachers', () => {
    const teacherLogin = workflow.login('teacher_demo', 'GarimaTeacher!2026');
    const teacherPayload = verifyToken(teacherLogin.accessToken!)!;
    const proj = workflow.getTeacherProjection(teacherPayload);
    assert.ok(proj.maskedAlerts.length >= 1);
    const serialized = JSON.stringify(proj);
    assert.equal(serialized.includes('total_score'), false);
    assert.equal(serialized.includes('answers_json'), false);
    assert.equal(serialized.includes('clinical_note'), false);
    assert.equal(serialized.includes('phq1'), false);
    assert.equal(serialized.includes('severity_band'), false);
  });

  it('handles idempotent retry, conflict quarantine, and non-silent notification failure', () => {
    const studentLogin = workflow.login('student_demo', 'GarimaStudent!2026');
    const studentPayload = verifyToken(studentLogin.accessToken!)!;

    // Reject missing required items
    const incomplete = workflow.ingestSyncBatch(studentPayload, [
      {
        idempotencyKey: 'idem-incomplete-001',
        studentUid: 'GRM-S1-001',
        instrumentCode: 'PHQ-9',
        timepoint: 'baseline',
        collectionMethod: 'single_device_rotation',
        answers: { phq1: 1, phq2: 1 },
      },
    ]);
    assert.equal(incomplete.receipts[0].status, 'rejected');

    // Reject cross-student UID submission
    assert.throws(() =>
      workflow.ingestSyncBatch(studentPayload, [
        {
          idempotencyKey: 'idem-cross-001',
          studentUid: 'GRM-S1-002',
          instrumentCode: 'RIBS',
          timepoint: 'baseline',
          collectionMethod: 'digital_self',
          answers: { ribs1: 3, ribs2: 3, ribs3: 3, ribs4: 3 },
        },
      ]),
    );

    // Valid elevated submission with simulated notification failure
    const fullPhq = { phq1: 2, phq2: 2, phq3: 2, phq4: 2, phq5: 2, phq6: 2, phq7: 1, phq8: 0, phq9: 0 };
    const first = workflow.ingestSyncBatch(studentPayload, [
      {
        idempotencyKey: 'idem-phq-valid-001',
        studentUid: 'GRM-S1-001',
        instrumentCode: 'PHQ-9',
        timepoint: 'baseline',
        collectionMethod: 'single_device_rotation',
        answers: fullPhq,
        durationSeconds: 180,
        simulateNotificationFailure: true,
        encryptedEnvelopeMeta: { algorithm: 'AES-256-GCM', payloadHash: 'sha256:demo', ivLength: 12 },
      },
    ]);
    assert.equal(first.receipts[0].status, 'accepted');
    const receiptId = first.receipts[0].serverReceiptId;

    // Retrying same idempotency key returns original receipt without duplicate row
    const retry = workflow.ingestSyncBatch(studentPayload, [
      {
        idempotencyKey: 'idem-phq-valid-001',
        studentUid: 'GRM-S1-001',
        instrumentCode: 'PHQ-9',
        timepoint: 'baseline',
        collectionMethod: 'single_device_rotation',
        answers: fullPhq,
      },
    ]);
    assert.equal(retry.receipts[0].status, 'duplicate_returned');
    assert.equal(retry.receipts[0].serverReceiptId, receiptId);

    // Second submission with DIFFERENT key + collection method is quarantined as mode conflict
    const conflict = workflow.ingestSyncBatch(studentPayload, [
      {
        idempotencyKey: 'idem-phq-conflict-002',
        studentUid: 'GRM-S1-001',
        instrumentCode: 'PHQ-9',
        timepoint: 'baseline',
        collectionMethod: 'paper_manual_entry',
        answers: fullPhq,
      },
    ]);
    assert.equal(conflict.receipts[0].status, 'quarantined_conflict');
    assert.equal(conflict.receipts[0].conflictType, 'quarantined_mode_conflict');

    // Notification failure MUST leave Red Flag OPEN in clinician projection!
    const clinChallenge = workflow.login('clinician_demo', 'GarimaClinician!2026');
    const clinAuthed = workflow.verifyMfa(verifyToken(clinChallenge.mfaTicket!)!, '246810');
    const clinPayload = verifyToken(clinAuthed.accessToken!)!;
    const cases = workflow.getClinicianCases(clinPayload).cases;
    const failedNotifCase = cases.find((c: any) => c.student_uid === 'GRM-S1-001');
    assert.ok(failedNotifCase);
    assert.equal(failedNotifCase.notification_status, 'failed');
    assert.equal(failedNotifCase.status, 'open');

    // Optimistic concurrency check on referral update
    const updated = workflow.recordClinicianAction(clinPayload, failedNotifCase.red_flag_id, {
      expectedVersion: failedNotifCase.version,
      newStatus: 'referred',
      referralNode: 'JIPMER_PUDUCHERRY',
      clinicalNote: 'Synthetic verification note — routed for clinical evaluation.',
    }) as any;
    assert.equal(updated.status, 'referred');
    assert.equal(updated.version, failedNotifCase.version + 1);

    assert.throws(() =>
      workflow.recordClinicianAction(clinPayload, failedNotifCase.red_flag_id, {
        expectedVersion: failedNotifCase.version, // stale version!
        newStatus: 'resolved_by_clinician',
      }),
    );
  });

  it('produces de-identified CSV/JSON exports excluding identity vault fields', () => {
    const resChallenge = workflow.login('research_demo', 'GarimaResearch!2026');
    const resAuthed = workflow.verifyMfa(verifyToken(resChallenge.mfaTicket!)!, '246810');
    const resPayload = verifyToken(resAuthed.accessToken!)!;
    const csvExport = workflow.exportDeidentified(resPayload, 'csv') as any;
    assert.equal(csvExport.format, 'csv');
    assert.ok(csvExport.content.includes('student_uid'));
    assert.equal(csvExport.content.includes('Synthetic Student'), false);
    assert.equal(csvExport.content.includes('clinical_note'), false);
  });

  it('persists contact inquiries and audit logs', () => {
    const saved = workflow.createContactInquiry({
      name: 'Test Researcher',
      email: 'test@example.org',
      institution: 'Demo Institute',
      topic: 'Collaboration',
      message: 'This is a valid integration test inquiry message.',
    });
    assert.equal(saved.status, 'received');
    const events = workflow.getAuditEvents() as any[];
    assert.ok(events.some((e) => e.action === 'CONTACT_INQUIRY_SUBMITTED'));
  });

  it('adds, lists, validates, and deletes real gallery photos', () => {
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
    assert.throws(() =>
      workflow.addGalleryPhoto({
        title: 'Bad SVG',
        category: 'School Visits',
        description: 'Should be rejected for XSS safety.',
        imageDataUrl: 'data:image/svg+xml;base64,PHN2Zy8+',
      }),
    );

    const added = workflow.addGalleryPhoto({
      title: 'Sample School Inquiry Visit',
      category: 'School Visits',
      location: 'Villupuram District',
      eventDate: '2026-12-28',
      description: 'Verification record confirming persistent gallery upload and description.',
      imageDataUrl: tinyPng,
    });
    assert.equal(added.category, 'School Visits');
    assert.equal(workflow.listGalleryPhotos().length, 1);

    workflow.deleteGalleryPhoto(added.id);
    assert.equal(workflow.listGalleryPhotos().length, 0);
  });
});
