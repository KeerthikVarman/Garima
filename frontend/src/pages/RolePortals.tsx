import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { AuthUser, apiRequest } from '../lib/api';

export function TeacherPortal() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [courseId, setCourseId] = useState('');
  const [classLabel, setClassLabel] = useState('Class 9-A');
  const [attendanceCount, setAttendanceCount] = useState(32);
  const [sessionMinutes, setSessionMinutes] = useState(45);
  const [notes, setNotes] = useState('');

  async function load() {
    try {
      const res = await apiRequest('/teacher/projection');
      setData(res);
      if (!courseId && res.courses?.[0]?.id) setCourseId(res.courses[0].id);
    } catch (err: any) {
      setError(err?.message || 'Unable to load Teacher Portal.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submitDelivery(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      await apiRequest('/teacher/delivery-logs', {
        method: 'POST',
        body: { courseId, classLabel, attendanceCount: Number(attendanceCount), sessionMinutes: Number(sessionMinutes), notes },
      });
      setMsg('Module delivery and attendance logged.');
      setNotes('');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Could not log delivery.');
    }
  }

  async function initiateFollowUp(rfId: string) {
    setMsg('');
    setError('');
    try {
      const res = await apiRequest(`/teacher/red-flags/${rfId}/initiate-follow-up`, { method: 'POST' });
      setMsg(res.message);
      await load();
    } catch (err: any) {
      setError(err?.message || 'Unable to initiate follow-up.');
    }
  }

  if (error && !data) return <div className="callout callout-danger">{error}</div>;
  if (!data) return <p className="muted">Loading masked school projection…</p>;

  return (
    <div>
      <span className="section-kicker">School Projection · Masked View</span>
      <h1>Teacher / Facilitator Portal</h1>
      <div className="callout mb-3 text-sm">
        <Lock size={15} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
        <strong>Privacy Boundary Enforced:</strong> {data.privacyNotice}
      </div>
      {msg && <div className="callout callout-ok mb-3 text-sm">{msg}</div>}
      {error && <div className="callout callout-danger mb-3 text-sm">{error}</div>}

      <div className="card card-accent mb-3">
        <h2>Masked Follow-Up Alerts ({data.maskedAlerts.length})</h2>
        {data.maskedAlerts.length === 0 ? (
          <p className="text-sm muted mb-0">No active follow-up prompts for this school.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Student UID</th><th>Action Prompt</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {data.maskedAlerts.map((a: any) => (
                  <tr key={a.id}>
                    <td className="mono"><strong>{a.student_uid}</strong></td>
                    <td className="text-sm">{a.masked_teacher_prompt}</td>
                    <td><span className="badge badge-warn">{a.referral_stage_label || a.status}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={a.status !== 'open'}
                        onClick={() => initiateFollowUp(a.id)}
                      >
                        {a.status === 'open' ? 'Initiate Follow-Up' : 'Initiated'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>Class Roster (De-identified UIDs)</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>UID</th><th>Class</th><th>Wave</th><th>Completion</th></tr></thead>
              <tbody>
                {data.roster.map((r: any) => (
                  <tr key={r.student_uid}>
                    <td className="mono">{r.student_uid}</td>
                    <td>{r.class_label}</td>
                    <td>{r.latest_timepoint}</td>
                    <td><span className={`badge ${r.completion_status === 'completed' ? 'badge-ok' : 'badge-navy'}`}>{r.completion_status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2>Log Module Delivery &amp; Attendance</h2>
          <form onSubmit={submitDelivery}>
            <div className="field">
              <label htmlFor="t-course">Intervention Module</label>
              <select id="t-course" className="select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {data.courses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="t-class">Class / Section</label>
                <input id="t-class" className="input" required value={classLabel} onChange={(e) => setClassLabel(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="t-att">Attendance Count</label>
                <input id="t-att" type="number" min={0} className="input" required value={attendanceCount} onChange={(e) => setAttendanceCount(Number(e.target.value))} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="t-min">Session Minutes (max 60)</label>
              <input id="t-min" type="number" min={1} max={60} className="input" required value={sessionMinutes} onChange={(e) => setSessionMinutes(Number(e.target.value))} />
            </div>
            <div className="field">
              <label htmlFor="t-note">Non-Clinical Delivery Notes</label>
              <input id="t-note" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., Peer-Buddy pairing used cleanly" />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Log Delivery</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function ClinicianPortal() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');
  const [newStatus, setNewStatus] = useState<'follow_up_initiated' | 'referred' | 'in_review' | 'resolved_by_clinician'>('referred');
  const [referralNode, setReferralNode] = useState<'DMHP_VILLUPURAM' | 'JIPMER_PUDUCHERRY' | 'SMVMCH_CAP'>('DMHP_VILLUPURAM');
  const [clinicalNote, setClinicalNote] = useState('');

  const [courseTitle, setCourseTitle] = useState('');
  const [courseSummary, setCourseSummary] = useState('');
  const [courseGuide, setCourseGuide] = useState('');

  async function load() {
    try {
      const res = await apiRequest('/clinician/cases');
      setData(res);
      if (!selectedId && res.cases?.[0]?.red_flag_id) setSelectedId(res.cases[0].red_flag_id);
    } catch (err: any) {
      setError(err?.message || 'Unable to load clinician projection.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submitAction(e: React.FormEvent) {
    e.preventDefault();
    const target = data?.cases?.find((c: any) => c.red_flag_id === selectedId);
    if (!target) return;
    setError('');
    setMsg('');
    try {
      await apiRequest(`/clinician/red-flags/${target.red_flag_id}/actions`, {
        method: 'POST',
        body: {
          expectedVersion: target.version,
          newStatus,
          referralNode,
          clinicalNote,
        },
      });
      setMsg('Clinical referral action recorded with optimistic concurrency lock.');
      setClinicalNote('');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Action failed.');
    }
  }

  async function publishCourse(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await apiRequest('/courses', {
        method: 'POST',
        body: { title: courseTitle, summary: courseSummary, facilitatorGuide: courseGuide, durationMinutes: 45 },
      });
      setMsg('Versioned course draft published to school tenants.');
      setCourseTitle('');
      setCourseSummary('');
      setCourseGuide('');
    } catch (err: any) {
      setError(err?.message || 'Course publish failed.');
    }
  }

  if (error && !data) return <div className="callout callout-danger">{error}</div>;
  if (!data) return <p className="muted">Loading assigned clinical cases…</p>;

  return (
    <div>
      <span className="section-kicker">Clinician Projection · Assigned Schools Only</span>
      <h1>Clinician Portal — Red Flag &amp; Referral Management</h1>
      <div className="callout callout-danger mb-3 text-sm">
        <ShieldAlert size={16} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
        {data.safetyNotice}
      </div>
      {msg && <div className="callout callout-ok mb-3 text-sm">{msg}</div>}
      {error && <div className="callout callout-danger mb-3 text-sm">{error}</div>}

      <div className="card mb-3">
        <h2>Assigned Red Flag Cases ({data.cases.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>UID / School</th><th>Instrument</th><th>Score</th><th>Reason</th><th>Notification</th><th>Status (v)</th></tr></thead>
            <tbody>
              {data.cases.map((c: any) => (
                <tr key={c.red_flag_id} style={{ background: selectedId === c.red_flag_id ? 'var(--g-teal-light)' : undefined }}>
                  <td>
                    <strong className="mono">{c.student_uid}</strong><br />
                    <span className="text-xs muted">{c.school_code}</span>
                  </td>
                  <td><span className="badge badge-navy">{c.instrument_code}</span><br /><span className="text-xs muted">{c.scoring_rule_ver}</span></td>
                  <td><strong>{c.total_score}</strong><br /><span className="text-xs muted">{c.severity_band}</span></td>
                  <td className="text-xs">{c.red_flag_reason}</td>
                  <td>
                    <span className={`badge ${c.notification_status === 'failed' ? 'badge-danger' : 'badge-ok'}`}>
                      {c.notification_status}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-teal">{c.status}</span> <span className="text-xs muted">v{c.version}</span><br />
                    <button type="button" className="btn btn-outline btn-sm mt-1" onClick={() => setSelectedId(c.red_flag_id)}>
                      Select
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card card-accent">
          <h3>Record Referral / Counselling Action</h3>
          <form onSubmit={submitAction}>
            <div className="field">
              <label htmlFor="c-case">Selected Case</label>
              <select id="c-case" className="select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                {data.cases.map((c: any) => <option key={c.red_flag_id} value={c.red_flag_id}>{c.student_uid} — {c.instrument_code} (v{c.version})</option>)}
              </select>
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="c-status">Workflow Status</label>
                <select id="c-status" className="select" value={newStatus} onChange={(e) => setNewStatus(e.target.value as any)}>
                  <option value="follow_up_initiated">Follow-Up Initiated</option>
                  <option value="referred">Referred</option>
                  <option value="in_review">In Clinical Review</option>
                  <option value="resolved_by_clinician">Resolved by Clinician</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-node">Referral Node</label>
                <select id="c-node" className="select" value={referralNode} onChange={(e) => setReferralNode(e.target.value as any)}>
                  <option value="DMHP_VILLUPURAM">DMHP Villupuram</option>
                  <option value="JIPMER_PUDUCHERRY">JIPMER Puducherry</option>
                  <option value="SMVMCH_CAP">SMVMCH CAP OPD</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="c-note">Clinician Note (Strictly Hidden from Teachers)</label>
              <textarea id="c-note" className="textarea" value={clinicalNote} onChange={(e) => setClinicalNote(e.target.value)} placeholder="Record clinical evaluation / follow-up status…" />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Update Case (Optimistic Lock)</button>
          </form>
        </div>

        <div className="card">
          <h3>Course Authoring &amp; School Publishing</h3>
          <form onSubmit={publishCourse}>
            <div className="field">
              <label htmlFor="co-title">Course / Module Title</label>
              <input id="co-title" className="input" required minLength={3} value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="co-sum">Summary</label>
              <input id="co-sum" className="input" required minLength={5} value={courseSummary} onChange={(e) => setCourseSummary(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="co-guide">Facilitator Guidance (non-diagnostic)</label>
              <textarea id="co-guide" className="textarea" required minLength={5} value={courseGuide} onChange={(e) => setCourseGuide(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-navy btn-sm"><Plus size={14} aria-hidden="true" /> Publish Course Draft</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminPortal({ user }: { user: AuthUser }) {
  const [data, setData] = useState<any>(null);
  const [audit, setAudit] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [schCode, setSchCode] = useState('');
  const [schName, setSchName] = useState('');
  const [schDistrict, setSchDistrict] = useState('Cuddalore');
  const [schSector, setSchSector] = useState<'government' | 'private'>('government');
  const [schSetting, setSchSetting] = useState<'rural' | 'urban'>('rural');

  const [stuSchoolId, setStuSchoolId] = useState('');
  const [stuClass, setStuClass] = useState('Class 9-B');
  const [stuSex, setStuSex] = useState('female');
  const [stuRef, setStuRef] = useState('');

  async function load() {
    try {
      const [ov, au] = await Promise.all([apiRequest('/admin/overview'), apiRequest('/admin/audit-events')]);
      setData(ov);
      setAudit(au.events || []);
      if (!stuSchoolId && ov.schools?.[0]?.id) setStuSchoolId(ov.schools[0].id);
    } catch (err: any) {
      setError(err?.message || 'Unable to load admin view.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addSchool(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const res = await apiRequest('/admin/schools', {
        method: 'POST',
        body: { code: schCode, name: schName, district: schDistrict, sector: schSector, setting: schSetting },
      });
      setMsg(`Onboarded school ${res.code} (${res.name}).`);
      setSchCode('');
      setSchName('');
      await load();
    } catch (err: any) {
      setError(err?.message || 'School onboarding failed.');
    }
  }

  async function addStudent(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const res = await apiRequest('/admin/students', {
        method: 'POST',
        body: { schoolId: stuSchoolId, classLabel: stuClass, sexCategory: stuSex, identityReference: stuRef },
      });
      setMsg(`Generated UID ${res.studentUid} for ${res.schoolCode} (encrypted separately in identity vault).`);
      setStuRef('');
      await load();
    } catch (err: any) {
      setError(err?.message || 'UID generation failed.');
    }
  }

  if (error && !data) return <div className="callout callout-danger">{error}</div>;
  if (!data) return <p className="muted">Loading onboarding &amp; operations…</p>;

  return (
    <div>
      <span className="section-kicker">{user.role}</span>
      <h1>Admin &amp; School Onboarding</h1>
      <div className="callout mb-3 text-sm">{data.privacyNotice}</div>
      {msg && <div className="callout callout-ok mb-3 text-sm">{msg}</div>}
      {error && <div className="callout callout-danger mb-3 text-sm">{error}</div>}

      <div className="grid grid-4 mb-3">
        <div className="card"><div className="stat-value">{data.counts.schools}</div><div className="stat-label">Schools</div></div>
        <div className="card"><div className="stat-value">{data.counts.students}</div><div className="stat-label">Student UIDs</div></div>
        <div className="card"><div className="stat-value">{data.counts.syncReceipts}</div><div className="stat-label">Sync Receipts</div></div>
        <div className="card"><div className="stat-value">{data.counts.quarantinedConflicts}</div><div className="stat-label">Conflicts</div></div>
      </div>

      <div className="grid grid-2 mb-3">
        <div className="card">
          <h3>Onboard Participating School</h3>
          <form onSubmit={addSchool}>
            <div className="grid grid-2">
              <div className="field"><label htmlFor="s-code">School Code</label><input id="s-code" className="input mono" required placeholder="SCH-TEST-05" value={schCode} onChange={(e) => setSchCode(e.target.value)} /></div>
              <div className="field"><label htmlFor="s-dist">District</label><input id="s-dist" className="input" required value={schDistrict} onChange={(e) => setSchDistrict(e.target.value)} /></div>
            </div>
            <div className="field"><label htmlFor="s-name">School Name (Sandbox Label)</label><input id="s-name" className="input" required value={schName} onChange={(e) => setSchName(e.target.value)} /></div>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="s-sec">Sector</label>
                <select id="s-sec" className="select" value={schSector} onChange={(e) => setSchSector(e.target.value as any)}>
                  <option value="government">Government</option>
                  <option value="private">Private</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="s-set">Setting</label>
                <select id="s-set" className="select" value={schSetting} onChange={(e) => setSchSetting(e.target.value as any)}>
                  <option value="rural">Rural</option>
                  <option value="urban">Urban</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Onboard School</button>
          </form>
        </div>

        {user.role === 'RESEARCH_ADMIN' ? (
          <div className="card card-accent">
            <h3>Generate Student UID (Encrypted Identity Vault)</h3>
            <form onSubmit={addStudent}>
              <div className="field">
                <label htmlFor="u-sch">School</label>
                <select id="u-sch" className="select" value={stuSchoolId} onChange={(e) => setStuSchoolId(e.target.value)}>
                  {data.schools.map((s: any) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
                </select>
              </div>
              <div className="grid grid-2">
                <div className="field"><label htmlFor="u-cls">Class / Section</label><input id="u-cls" className="input" required value={stuClass} onChange={(e) => setStuClass(e.target.value)} /></div>
                <div className="field">
                  <label htmlFor="u-sex">Sex Category</label>
                  <select id="u-sex" className="select" value={stuSex} onChange={(e) => setStuSex(e.target.value)}>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                    <option value="unspecified">Unspecified</option>
                  </select>
                </div>
              </div>
              <div className="field"><label htmlFor="u-ref">Synthetic Vault Label (Encrypted at Rest)</label><input id="u-ref" className="input" required placeholder="Synthetic Ref Only" value={stuRef} onChange={(e) => setStuRef(e.target.value)} /></div>
              <button type="submit" className="btn btn-navy btn-sm">Generate UID</button>
            </form>
          </div>
        ) : (
          <div className="card">
            <h3>Platform Accounts (No Clinical Access)</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Username</th><th>Role</th><th>MFA</th></tr></thead>
                <tbody>
                  {data.users.map((u: any) => (
                    <tr key={u.id}><td className="mono">{u.username}</td><td>{u.role}</td><td>{u.mfa_enabled ? 'Enabled' : 'No'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-2">
          <h3 className="mb-0">Append-Only Audit Trail (Latest {audit.length})</h3>
          <button type="button" className="btn btn-outline btn-sm" onClick={load}><RefreshCw size={13} aria-hidden="true" /> Refresh</button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Timestamp</th><th>Action</th><th>Role</th><th>Resource</th></tr></thead>
            <tbody>
              {audit.slice(0, 15).map((e) => (
                <tr key={e.id}>
                  <td className="text-xs mono">{e.occurred_at.slice(0, 19).replace('T', ' ')}</td>
                  <td className="mono text-xs"><strong>{e.action}</strong></td>
                  <td className="text-xs">{e.actor_role || 'public'}</td>
                  <td className="text-xs muted">{e.resource_type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ProxyReportsPortal({ user }: { user: AuthUser }) {
  const [summary, setSummary] = useState<any>(null);
  const [studentUid, setStudentUid] = useState('GRM-S1-003');
  const [collectionMethod, setCollectionMethod] = useState<'paper_manual_entry' | 'triage_mini_form'>('triage_mini_form');
  const [phqScoreItem, setPhqScoreItem] = useState(1);
  const [item9, setItem9] = useState(0);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function loadReports() {
    if (user.role !== 'RESEARCH_ADMIN') return;
    try {
      setSummary(await apiRequest('/reports/summary'));
    } catch (err: any) {
      setError(err?.message || 'Unable to load reports.');
    }
  }

  useEffect(() => {
    loadReports();
  }, [user.role]);

  async function submitProxy(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const answers: Record<string, number> = {
        phq1: phqScoreItem,
        phq2: phqScoreItem,
        phq3: phqScoreItem,
        phq4: phqScoreItem,
        phq5: phqScoreItem,
        phq6: phqScoreItem,
        phq7: phqScoreItem,
        phq8: 0,
        phq9: item9,
      };
      const res = await apiRequest<{ receipts: any[] }>('/sync/batches', {
        method: 'POST',
        body: {
          submissions: [
            {
              idempotencyKey: `proxy-${studentUid}-${Date.now()}`,
              studentUid,
              instrumentCode: 'PHQ-9',
              timepoint: 'baseline',
              collectionMethod,
              answers,
              durationSeconds: 90,
            },
          ],
        },
      });
      setMsg(`Proxy submission recorded: ${res.receipts[0]?.status} (Receipt: ${res.receipts[0]?.serverReceiptId || 'N/A'}).`);
      await loadReports();
    } catch (err: any) {
      setError(err?.message || 'Proxy submission failed.');
    }
  }

  async function downloadCsv() {
    setError('');
    try {
      const res = await apiRequest<{ filename: string; content: string }>('/reports/export?format=csv');
      const blob = new Blob([res.content], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err?.message || 'Export denied or failed.');
    }
  }

  return (
    <div>
      <span className="section-kicker">Field Operations &amp; De-Identified Analytics</span>
      <h1>Proxy Entry &amp; Reports / Analytics</h1>
      {msg && <div className="callout callout-ok mb-3 text-sm"><CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />{msg}</div>}
      {error && <div className="callout callout-danger mb-3 text-sm">{error}</div>}

      <div className="grid grid-2">
        <div className="card card-accent">
          <h2>Same-Day Triage Mini-Form / Paper Mirror</h2>
          <p className="text-xs muted">Tags records explicitly as <code>triage_mini_form</code> or <code>paper_manual_entry</code> to prevent delayed Red Flag escalation.</p>
          <form onSubmit={submitProxy}>
            <div className="field">
              <label htmlFor="p-uid">Student UID</label>
              <input id="p-uid" className="input mono" required value={studentUid} onChange={(e) => setStudentUid(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="p-mode">Collection Method</label>
              <select id="p-mode" className="select" value={collectionMethod} onChange={(e) => setCollectionMethod(e.target.value as any)}>
                <option value="triage_mini_form">Same-Day Triage Mini-Form</option>
                <option value="paper_manual_entry">Paper-Form Manual Entry</option>
              </select>
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="p-val">Sample Item Value (0–3)</label>
                <select id="p-val" className="select" value={phqScoreItem} onChange={(e) => setPhqScoreItem(Number(e.target.value))}>
                  <option value={0}>0 — Not at all</option>
                  <option value={1}>1 — Several days</option>
                  <option value={2}>2 — More than half</option>
                  <option value={3}>3 — Nearly every day</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="p-i9">Safety Item (Item 9)</label>
                <select id="p-i9" className="select" value={item9} onChange={(e) => setItem9(Number(e.target.value))}>
                  <option value={0}>0 — No</option>
                  <option value={1}>1 — Flag for clinical review</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Submit Proxy Entry</button>
          </form>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-2">
            <h2 className="mb-0">De-Identified Research Summary</h2>
            {user.role === 'RESEARCH_ADMIN' && (
              <button type="button" className="btn btn-navy btn-sm" onClick={downloadCsv}>
                <Download size={14} aria-hidden="true" /> Export CSV
              </button>
            )}
          </div>
          {user.role !== 'RESEARCH_ADMIN' ? (
            <div className="callout text-sm">
              <AlertTriangle size={15} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
              De-identified longitudinal exports are restricted to <strong>RESEARCH_ADMIN</strong>.
            </div>
          ) : summary ? (
            <>
              <div className="callout callout-warn mb-2 text-xs">{summary.disclaimer}</div>
              <div className="grid grid-3 mb-2">
                <div className="card" style={{ padding: '0.75rem' }}><div className="stat-value" style={{ fontSize: '1.4rem' }}>{summary.totalSubmissions}</div><div className="text-xs muted">Submissions</div></div>
                <div className="card" style={{ padding: '0.75rem' }}><div className="stat-value" style={{ fontSize: '1.4rem' }}>{summary.totalRedFlags}</div><div className="text-xs muted">Red Flags</div></div>
                <div className="card" style={{ padding: '0.75rem' }}><div className="stat-value" style={{ fontSize: '1.4rem' }}>{summary.quarantinedConflicts}</div><div className="text-xs muted">Conflicts</div></div>
              </div>
              <p className="text-xs muted mb-0">
                Collection methods: {summary.byMethod.map((m: any) => `${m.collection_method}: ${m.count}`).join(' · ') || 'None yet'}
              </p>
            </>
          ) : (
            <p className="muted text-sm">Loading research summary…</p>
          )}
        </div>
      </div>
    </div>
  );
}
