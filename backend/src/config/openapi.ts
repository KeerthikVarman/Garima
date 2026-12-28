export function buildOpenApiSpec() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Project GARIMA Platform API (Local Sandbox)',
      version: '1.0.0-pilot-baseline',
      description:
        'REST/JSON API implementing Project GARIMA’s modular-monolith domain boundaries: Identity/MFA, Institutions & UID Vault, Courses & Delivery, Assessments, Encrypted Offline Sync, Deterministic Scoring & Red Flag Referrals, Tenant Projections, De-Identified Reporting, Audit Logs, and Contact Inquiries. Screening outputs are triage indicators only and never autonomous clinical diagnoses.',
    },
    servers: [{ url: '/api' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    paths: {
      '/health': { get: { summary: 'Health & readiness check', responses: { '200': { description: 'OK' } } } },
      '/metrics': { get: { summary: 'OpenTelemetry-compatible JSON counters', responses: { '200': { description: 'Metrics snapshot' } } } },
      '/contact': { post: { summary: 'Submit validated contact inquiry', responses: { '201': { description: 'Saved' } } } },
      '/resources/{docKey}': { get: { summary: 'Allowlisted download for authoritative proposal PDF or Tech Details DOCX', responses: { '200': { description: 'File stream' } } } },
      '/auth/login': { post: { summary: 'Authenticate user (returns token or MFA challenge)', responses: { '200': { description: 'Authenticated or MFA required' } } } },
      '/auth/mfa/verify': { post: { summary: 'Complete MFA challenge for privileged roles', responses: { '200': { description: 'Token issued' } } } },
      '/auth/me': { get: { summary: 'Get authenticated claims', security: [{ bearerAuth: [] }], responses: { '200': { description: 'User claims' } } } },
      '/courses': {
        get: { summary: 'List courses for caller role/school', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Course list' } } },
        post: { summary: 'Clinician creates/publishes a versioned course', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' } } },
      },
      '/teacher/projection': { get: { summary: 'Masked school projection (strictly NO clinical scores/notes)', security: [{ bearerAuth: [] }], responses: { '200': { description: 'School roster & masked alerts' } } } },
      '/teacher/delivery-logs': { post: { summary: 'Log classroom session delivery & attendance', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Logged' } } } },
      '/teacher/red-flags/{id}/initiate-follow-up': { post: { summary: 'Teacher initiates masked support follow-up', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Follow-up recorded' } } } },
      '/assessments/packages': { get: { summary: 'Download active assessment packages for offline student PWA', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Packages' } } } },
      '/sync/batches': { post: { summary: 'Idempotent submission & encrypted offline batch ingestion', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Receipts and quarantine status' } } } },
      '/sync/receipts': { get: { summary: 'List server sync receipts', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Receipts' } } } },
      '/clinician/cases': { get: { summary: 'Clinician assigned-only Red Flag case projection (scores & item responses)', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Assigned cases' } } } },
      '/clinician/red-flags/{id}/actions': { post: { summary: 'Record referral/counselling action with optimistic version lock', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated' }, '409': { description: 'Optimistic version conflict' } } } },
      '/admin/overview': { get: { summary: 'School onboarding & platform status (no clinical notes/scores)', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Overview' } } } },
      '/admin/schools': { post: { summary: 'Onboard a participating school', security: [{ bearerAuth: [] }], responses: { '201': { description: 'School created' } } } },
      '/admin/students': { post: { summary: 'Generate random student UID & encrypted identity vault entry', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Student UID created' } } } },
      '/admin/audit-events': { get: { summary: 'Read append-only audit trail', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Audit logs' } } } },
      '/reports/summary': { get: { summary: 'De-identified research monitoring summary', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Summary' } } } },
      '/reports/export': { get: { summary: 'De-identified CSV/JSON export from research_projection', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Export payload' } } } },
    },
  };
}
