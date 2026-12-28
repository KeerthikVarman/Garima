import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { AuthGuard, AuthedRequest, Roles } from '../config/auth.guard';
import { buildOpenApiSpec } from '../config/openapi';
import { DbService } from '../database/db.service';
import { WorkflowService } from './workflow.service';

const LoginSchema = z.object({ username: z.string().min(2).max(80), password: z.string().min(4).max(120) });
const MfaSchema = z.object({ code: z.string().min(4).max(12) });
const ContactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(160),
  institution: z.string().max(160).optional(),
  topic: z.string().min(2).max(120),
  message: z.string().min(10).max(2000),
});
const GalleryPhotoSchema = z.object({
  title: z.string().min(2).max(120),
  category: z.enum(['School Visits', 'Teacher Workshops', 'Events & Meetings', 'Field Activities', 'Other']),
  location: z.string().max(140).optional(),
  eventDate: z.string().max(40).optional(),
  description: z.string().min(5).max(1000),
  imageDataUrl: z.string().min(30),
});
const DeliverySchema = z.object({
  courseId: z.string().min(4),
  classLabel: z.string().min(1).max(60),
  attendanceCount: z.number().int().min(0).max(300),
  sessionMinutes: z.number().int().min(1).max(60),
  notes: z.string().max(600).optional(),
});
const CourseSchema = z.object({
  title: z.string().min(3).max(120),
  summary: z.string().min(5).max(500),
  facilitatorGuide: z.string().min(5).max(1200),
  durationMinutes: z.number().int().min(15).max(60).optional(),
  schoolIds: z.array(z.string()).optional(),
});
const SyncBatchSchema = z.object({
  submissions: z
    .array(
      z.object({
        idempotencyKey: z.string().min(6).max(160),
        studentUid: z.string().min(4).max(40),
        instrumentCode: z.string().min(2).max(20),
        timepoint: z.enum(['baseline', 'month_3', 'month_6']),
        collectionMethod: z.enum(['digital_self', 'single_device_rotation', 'paper_manual_entry', 'triage_mini_form']),
        answers: z.record(z.string(), z.number()),
        durationSeconds: z.number().int().min(0).max(7200).optional(),
        simulateNotificationFailure: z.boolean().optional(),
        encryptedEnvelopeMeta: z
          .object({
            algorithm: z.string(),
            payloadHash: z.string(),
            ivLength: z.number().optional(),
          })
          .optional(),
      }),
    )
    .min(1)
    .max(50),
});
const ClinicianActionSchema = z.object({
  expectedVersion: z.number().int().min(1),
  newStatus: z.enum(['open', 'follow_up_initiated', 'referred', 'in_review', 'resolved_by_clinician']),
  referralNode: z.enum(['DMHP_VILLUPURAM', 'JIPMER_PUDUCHERRY', 'SMVMCH_CAP']).optional(),
  clinicalNote: z.string().max(1500).optional(),
});
const SchoolSchema = z.object({
  code: z.string().min(3).max(30),
  name: z.string().min(3).max(160),
  district: z.string().min(2).max(80),
  sector: z.enum(['government', 'private']),
  setting: z.enum(['rural', 'urban']),
});
const StudentUidSchema = z.object({
  schoolId: z.string().min(4),
  classLabel: z.string().min(1).max(40),
  sexCategory: z.enum(['female', 'male', 'other', 'unspecified']).default('unspecified'),
  identityReference: z.string().min(2).max(160),
});

const ALLOWLISTED_RESOURCES: Record<string, { file: string; mime: string; downloadName: string }> = {
  'proposal-pdf': {
    file: 'PROJECT GARIMA PROPOSAL Ver 1.0 ICMR.pdf',
    mime: 'application/pdf',
    downloadName: 'PROJECT_GARIMA_PROPOSAL_Ver_1.0_ICMR.pdf',
  },
  'tech-details-docx': {
    file: 'GARIMA Tech Details.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    downloadName: 'GARIMA_Tech_Details_v1.0.docx',
  },
};

function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new BadRequestException(parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; '));
  }
  return parsed.data;
}

@Controller('api')
export class GarimaController {
  constructor(
    private readonly dbSvc: DbService,
    private readonly workflow: WorkflowService,
  ) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'garima-platform-api',
      database: 'node:sqlite (PostgreSQL RLS schema ready in backend/db/postgres/)',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('metrics')
  metrics() {
    return {
      service: 'garima-platform-api',
      otelCompatible: true,
      counters: this.dbSvc.metrics,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('openapi.json')
  openApi() {
    return buildOpenApiSpec();
  }

  @Get('docs')
  @Header('Content-Type', 'text/html; charset=utf-8')
  docsHtml() {
    const spec = buildOpenApiSpec();
    const rows = Object.entries(spec.paths)
      .flatMap(([p, methods]) =>
        Object.entries(methods as Record<string, any>).map(
          ([m, info]) =>
            `<tr><td><code>${m.toUpperCase()}</code></td><td><code>/api${p}</code></td><td>${info.summary ?? ''}</td></tr>`,
        ),
      )
      .join('');
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>GARIMA OpenAPI Docs</title>
      <style>body{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;color:#0b2545;background:#f5f8fa}
      table{width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(11,37,69,.08)}
      th,td{text-align:left;padding:.75rem 1rem;border-bottom:1px solid #e2e8f0}th{background:#0b2545;color:#fff}
      code{background:#eef4f6;padding:2px 6px;border-radius:4px;font-size:.9em}a{color:#0f766e}</style></head>
      <body><h1>Project GARIMA — OpenAPI 3.1 Reference</h1><p>${spec.info.description}</p>
      <p><a href="/api/openapi.json">Download raw OpenAPI 3.1 JSON</a></p>
      <table><thead><tr><th>Method</th><th>Endpoint</th><th>Summary</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
  }

  @Get('resources/:docKey')
  downloadResource(@Param('docKey') docKey: string, @Res() res: Response) {
    const entry = ALLOWLISTED_RESOURCES[docKey];
    if (!entry) throw new NotFoundException('Requested reference document is not available.');
    const fullPath = path.resolve(process.cwd(), entry.file);
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException('Reference document file not found on disk.');
    }
    res.setHeader('Content-Type', entry.mime);
    res.setHeader('Content-Disposition', `attachment; filename="${entry.downloadName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    fs.createReadStream(fullPath).pipe(res);
  }

  @Post('contact')
  contact(@Body() body: unknown) {
    const data = parseOrThrow(ContactSchema, body);
    return this.workflow.createContactInquiry(data);
  }

  @Get('gallery')
  listGallery() {
    return { photos: this.workflow.listGalleryPhotos() };
  }

  @Post('gallery')
  addGallery(@Body() body: unknown) {
    const data = parseOrThrow(GalleryPhotoSchema, body);
    return { photo: this.workflow.addGalleryPhoto(data) };
  }

  @Delete('gallery/:id')
  deleteGallery(@Param('id') id: string) {
    return this.workflow.deleteGalleryPhoto(id);
  }

  @Post('auth/login')
  login(@Body() body: unknown) {
    const data = parseOrThrow(LoginSchema, body);
    return this.workflow.login(data.username, data.password);
  }

  @Post('auth/mfa/verify')
  @UseGuards(AuthGuard)
  verifyMfa(@Req() req: AuthedRequest, @Body() body: unknown) {
    const data = parseOrThrow(MfaSchema, body);
    return this.workflow.verifyMfa(req.user!, data.code);
  }

  @Get('auth/me')
  @UseGuards(AuthGuard)
  me(@Req() req: AuthedRequest) {
    return { user: req.user };
  }

  @Get('courses')
  @UseGuards(AuthGuard)
  @Roles('TEACHER', 'CLINICIAN', 'RESEARCH_ADMIN')
  courses(@Req() req: AuthedRequest) {
    return { courses: this.workflow.getCourses(req.user!) };
  }

  @Post('courses')
  @UseGuards(AuthGuard)
  @Roles('CLINICIAN')
  createCourse(@Req() req: AuthedRequest, @Body() body: unknown) {
    const data = parseOrThrow(CourseSchema, body);
    return this.workflow.createCourse(req.user!, data);
  }

  @Get('teacher/projection')
  @UseGuards(AuthGuard)
  @Roles('TEACHER')
  teacherProjection(@Req() req: AuthedRequest) {
    return this.workflow.getTeacherProjection(req.user!);
  }

  @Post('teacher/delivery-logs')
  @UseGuards(AuthGuard)
  @Roles('TEACHER')
  logDelivery(@Req() req: AuthedRequest, @Body() body: unknown) {
    const data = parseOrThrow(DeliverySchema, body);
    return this.workflow.logDelivery(req.user!, data);
  }

  @Post('teacher/red-flags/:id/initiate-follow-up')
  @UseGuards(AuthGuard)
  @Roles('TEACHER')
  initiateFollowUp(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.workflow.teacherInitiateFollowUp(req.user!, id);
  }

  @Get('assessments/packages')
  @UseGuards(AuthGuard)
  @Roles('STUDENT', 'TEACHER', 'CLINICIAN', 'RESEARCH_ADMIN')
  assessmentPackages(@Req() req: AuthedRequest) {
    return this.workflow.getAssessmentPackages(req.user!);
  }

  @Post('sync/batches')
  @UseGuards(AuthGuard)
  @Roles('STUDENT', 'TEACHER', 'CLINICIAN', 'RESEARCH_ADMIN')
  syncBatch(@Req() req: AuthedRequest, @Body() body: unknown) {
    const data = parseOrThrow(SyncBatchSchema, body);
    return this.workflow.ingestSyncBatch(req.user!, data.submissions);
  }

  @Get('sync/receipts')
  @UseGuards(AuthGuard)
  @Roles('STUDENT', 'TEACHER', 'CLINICIAN', 'RESEARCH_ADMIN', 'PLATFORM_ADMIN')
  syncReceipts(@Req() req: AuthedRequest) {
    if (req.user!.role === 'STUDENT' && req.user!.student_uid) {
      return {
        receipts: this.dbSvc.db
          .prepare(`SELECT server_receipt_id, idempotency_key, student_uid, status, received_at FROM sync_receipts WHERE student_uid = ? ORDER BY received_at DESC`)
          .all(req.user!.student_uid),
      };
    }
    return {
      receipts: this.dbSvc.db
        .prepare(`SELECT server_receipt_id, idempotency_key, student_uid, status, received_at FROM sync_receipts ORDER BY received_at DESC LIMIT 50`)
        .all(),
    };
  }

  @Get('clinician/cases')
  @UseGuards(AuthGuard)
  @Roles('CLINICIAN')
  clinicianCases(@Req() req: AuthedRequest) {
    return this.workflow.getClinicianCases(req.user!);
  }

  @Post('clinician/red-flags/:id/actions')
  @UseGuards(AuthGuard)
  @Roles('CLINICIAN')
  clinicianAction(@Req() req: AuthedRequest, @Param('id') id: string, @Body() body: unknown) {
    const data = parseOrThrow(ClinicianActionSchema, body);
    return this.workflow.recordClinicianAction(req.user!, id, data);
  }

  @Get('admin/overview')
  @UseGuards(AuthGuard)
  @Roles('RESEARCH_ADMIN', 'PLATFORM_ADMIN')
  adminOverview(@Req() req: AuthedRequest) {
    return this.workflow.getAdminOverview(req.user!);
  }

  @Post('admin/schools')
  @UseGuards(AuthGuard)
  @Roles('RESEARCH_ADMIN', 'PLATFORM_ADMIN')
  onboardSchool(@Req() req: AuthedRequest, @Body() body: unknown) {
    const data = parseOrThrow(SchoolSchema, body);
    return this.workflow.onboardSchool(req.user!, data);
  }

  @Post('admin/students')
  @UseGuards(AuthGuard)
  @Roles('RESEARCH_ADMIN')
  generateStudent(@Req() req: AuthedRequest, @Body() body: unknown) {
    const data = parseOrThrow(StudentUidSchema, body);
    return this.workflow.generateStudentUid(req.user!, data);
  }

  @Get('admin/audit-events')
  @UseGuards(AuthGuard)
  @Roles('RESEARCH_ADMIN', 'PLATFORM_ADMIN')
  auditEvents() {
    return { events: this.workflow.getAuditEvents() };
  }

  @Get('reports/summary')
  @UseGuards(AuthGuard)
  @Roles('RESEARCH_ADMIN')
  reportsSummary() {
    return this.workflow.getReportsSummary();
  }

  @Get('reports/export')
  @UseGuards(AuthGuard)
  @Roles('RESEARCH_ADMIN')
  reportsExport(@Req() req: AuthedRequest, @Query('format') format?: string) {
    return this.workflow.exportDeidentified(req.user!, format === 'csv' ? 'csv' : 'json');
  }
}
