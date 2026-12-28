-- Project GARIMA — PostgreSQL Row Level Security (RLS) Policies
-- Defense-in-depth layer executed after API RBAC/ABAC checks.
-- Transaction context must set:
--   SET LOCAL app.tenant_id = '<uuid>';
--   SET LOCAL app.user_role = 'STUDENT|TEACHER|CLINICIAN|RESEARCH_ADMIN|PLATFORM_ADMIN';
--   SET LOCAL app.user_id   = '<uuid>';

ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_identity_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE red_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE counselling_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_projection ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinician_projection ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_projection ENABLE ROW LEVEL SECURITY;

-- School projection: teachers/school admins see only their school tenant
CREATE POLICY school_proj_tenant_isolation ON school_projection
  USING (
    current_setting('app.user_role', true) IN ('TEACHER','RESEARCH_ADMIN')
    AND (
      current_setting('app.user_role', true) = 'RESEARCH_ADMIN'
      OR tenant_id::text = current_setting('app.tenant_id', true)
    )
  );

-- Clinical scores: strictly denied to TEACHER, STUDENT, PLATFORM_ADMIN
CREATE POLICY clinical_scores_role_guard ON clinical_scores
  USING (
    current_setting('app.user_role', true) = 'CLINICIAN'
    AND EXISTS (
      SELECT 1 FROM clinician_school_assignments csa
      WHERE csa.clinician_user_id::text = current_setting('app.user_id', true)
        AND csa.school_id = clinical_scores.school_id
    )
  );

-- Clinician projection: clinicians see only assigned schools/cases
CREATE POLICY clinician_proj_assigned_only ON clinician_projection
  USING (
    current_setting('app.user_role', true) = 'CLINICIAN'
    AND EXISTS (
      SELECT 1 FROM clinician_school_assignments csa
      WHERE csa.clinician_user_id::text = current_setting('app.user_id', true)
        AND csa.school_id = clinician_projection.school_id
    )
  );

-- Student submissions: student sees own only; assigned clinician sees clinical review; research admin uses de-identified projection
CREATE POLICY submissions_strict_isolation ON assessment_submissions
  USING (
    (current_setting('app.user_role', true) = 'STUDENT' AND student_uid IN (
      SELECT sp.student_uid FROM student_profiles sp
      WHERE sp.user_id::text = current_setting('app.user_id', true)
    ))
    OR (current_setting('app.user_role', true) = 'CLINICIAN' AND EXISTS (
      SELECT 1 FROM clinician_school_assignments csa
      WHERE csa.clinician_user_id::text = current_setting('app.user_id', true)
        AND csa.school_id = assessment_submissions.school_id
    ))
  );

-- Red flags: assigned clinician full access; teacher restricted to API masked view via school_projection
CREATE POLICY red_flags_isolation ON red_flags
  USING (
    current_setting('app.user_role', true) = 'CLINICIAN'
    AND EXISTS (
      SELECT 1 FROM clinician_school_assignments csa
      WHERE csa.clinician_user_id::text = current_setting('app.user_id', true)
        AND csa.school_id = red_flags.school_id
    )
  );

-- Identity vault: strictly restricted to designated RESEARCH_ADMIN custodian flow (audit required)
CREATE POLICY identity_vault_custodian_only ON student_identity_vault
  USING (current_setting('app.user_role', true) = 'RESEARCH_ADMIN');

-- Research projection: de-identified longitudinal table for RESEARCH_ADMIN only
CREATE POLICY research_proj_admin_only ON research_projection
  USING (current_setting('app.user_role', true) = 'RESEARCH_ADMIN');

-- Counselling actions: clinicians on assigned schools only (no teacher/admin access to clinical notes)
CREATE POLICY counselling_actions_clinician_only ON counselling_actions
  USING (
    current_setting('app.user_role', true) = 'CLINICIAN'
    AND EXISTS (
      SELECT 1 FROM red_flags rf
      JOIN clinician_school_assignments csa ON csa.school_id = rf.school_id
      WHERE rf.id = counselling_actions.red_flag_id
        AND csa.clinician_user_id::text = current_setting('app.user_id', true)
    )
  );
