import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  FileText,
  Image as ImageIcon,
  Mail,
  MessageSquare,
  Receipt,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Breadcrumbs } from '../components/SiteLayout';
import { Link } from '../components/Router';
import { StaffTaskItem, findStaffById } from '../data/staffTasksData';
import { apiRequest } from '../lib/api';

type UploadCategory = 'Bill' | 'Letter' | 'Photo';
type TaskPanelTab = 'none' | 'feedback' | 'Bill' | 'Letter' | 'Photo';

type TeamRole = 'Medical Team' | 'Technical Team';

interface StaffFeedbackEntry {
  id: string;
  staffId: string;
  taskId: string;
  authorName: string;
  teamRole?: TeamRole;
  note: string;
  createdAt: string;
}

interface StaffUploadEntry {
  id: string;
  staffId: string;
  taskId: string;
  category: UploadCategory;
  title: string;
  description: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  dataUrl: string;
  createdAt: string;
}

interface StaffRecordsPayload {
  feedback: StaffFeedbackEntry[];
  uploads: {
    bills: StaffUploadEntry[];
    letters: StaffUploadEntry[];
    photos: StaffUploadEntry[];
  };
}

const EMPTY_RECORDS: StaffRecordsPayload = {
  feedback: [],
  uploads: { bills: [], letters: [], photos: [] },
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function TaskCard({
  staffId,
  task,
  feedbackList,
  billsList,
  lettersList,
  photosList,
  onReload,
  onPreview,
}: {
  staffId: string;
  task: StaffTaskItem;
  feedbackList: StaffFeedbackEntry[];
  billsList: StaffUploadEntry[];
  lettersList: StaffUploadEntry[];
  photosList: StaffUploadEntry[];
  onReload: () => Promise<void>;
  onPreview: (item: StaffUploadEntry) => void;
}) {
  const [activeTab, setActiveTab] = useState<TaskPanelTab>('none');
  const [authorName, setAuthorName] = useState('');
  const [teamRole, setTeamRole] = useState<TeamRole>('Medical Team');
  const [note, setNote] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; dataUrl: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const toggleTab = (tab: TaskPanelTab) => {
    setError('');
    setSuccess('');
    setActiveTab((prev) => (prev === tab ? 'none' : tab));
  };

  async function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/staff/${staffId}/tasks/${task.id}/feedback`, {
        method: 'POST',
        body: { authorName, teamRole, note },
      });
      setAuthorName('');
      setNote('');
      setSuccess('Feedback saved.');
      await onReload();
    } catch (err: any) {
      setError(err?.message || 'Could not save feedback.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteFeedback(id: string) {
    if (!window.confirm('Remove this feedback note?')) return;
    setError('');
    try {
      await apiRequest(`/staff/feedback/${id}`, { method: 'DELETE' });
      await onReload();
    } catch (err: any) {
      setError(err?.message || 'Could not remove feedback.');
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setError('Only PNG, JPEG, WebP images or PDF files are allowed.');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File must be 5 MB or smaller.');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedFile({ name: file.name, dataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  }

  async function submitUpload(category: UploadCategory, e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a PNG, JPEG, WebP, or PDF file.');
      return;
    }
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/staff/${staffId}/tasks/${task.id}/uploads`, {
        method: 'POST',
        body: {
          category,
          title: uploadTitle,
          description: uploadDesc,
          originalName: selectedFile.name,
          dataUrl: selectedFile.dataUrl,
        },
      });
      setUploadTitle('');
      setUploadDesc('');
      setSelectedFile(null);
      const input = document.getElementById(`file-${task.id}-${category}`) as HTMLInputElement | null;
      if (input) input.value = '';
      setSuccess(`${category} uploaded to separate ${category}s archive.`);
      await onReload();
    } catch (err: any) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteUpload(id: string) {
    if (!window.confirm('Delete this uploaded file?')) return;
    setError('');
    try {
      await apiRequest(`/staff/uploads/${id}`, { method: 'DELETE' });
      await onReload();
    } catch (err: any) {
      setError(err?.message || 'Could not delete file.');
    }
  }

  const currentUploads =
    activeTab === 'Bill'
      ? billsList
      : activeTab === 'Letter'
        ? lettersList
        : activeTab === 'Photo'
          ? photosList
          : [];

  return (
    <article className="card card-accent" style={{ height: 'auto' }}>
      <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="badge badge-navy mono">{task.id}</span>
          <span className={`badge ${task.horizon === 'Short-Term' ? 'badge-teal' : 'badge-slate'}`}>
            {task.horizon}
          </span>
        </div>
        <span className="text-xs muted">
          <strong>Deadline:</strong> {task.deadline}
        </span>
      </div>

      <h3 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{task.title}</h3>
      <p className="text-sm mb-2">{task.details}</p>
      <p className="text-xs muted mb-2">
        <strong>Verification / Output Proof:</strong> {task.verificationProof}
      </p>

      {/* Separate Feedback & Document Collection Tabs */}
      <div
        className="flex flex-wrap gap-2"
        style={{ borderTop: '1px solid var(--g-border)', paddingTop: '0.8rem' }}
      >
        <button
          type="button"
          className={`filter-pill ${activeTab === 'feedback' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => toggleTab('feedback')}
        >
          <MessageSquare size={14} aria-hidden="true" />
          Feedback ({feedbackList.length})
        </button>

        <button
          type="button"
          className={`filter-pill ${activeTab === 'Bill' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => toggleTab('Bill')}
        >
          <Receipt size={14} aria-hidden="true" />
          Bills / Receipts ({billsList.length})
        </button>

        <button
          type="button"
          className={`filter-pill ${activeTab === 'Letter' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => toggleTab('Letter')}
        >
          <FileText size={14} aria-hidden="true" />
          Letters / Docs ({lettersList.length})
        </button>

        <button
          type="button"
          className={`filter-pill ${activeTab === 'Photo' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => toggleTab('Photo')}
        >
          <ImageIcon size={14} aria-hidden="true" />
          Photos ({photosList.length})
        </button>
      </div>

      {activeTab !== 'none' && (
        <div
          className="mt-3"
          style={{
            background: 'var(--g-bg)',
            border: '1px solid var(--g-border)',
            borderRadius: 'var(--g-radius)',
            padding: '1rem',
          }}
        >
          {error && <div className="callout callout-warn mb-2 text-xs">{error}</div>}
          {success && <div className="callout callout-ok mb-2 text-xs">{success}</div>}

          {activeTab === 'feedback' ? (
            <>
              <form onSubmit={submitFeedback} className="mb-3">
                <div className="grid grid-2 gap-2">
                  <div className="field mb-2">
                    <label htmlFor={`fb-name-${task.id}`}>Submitted By *</label>
                    <input
                      id={`fb-name-${task.id}`}
                      className="input"
                      required
                      placeholder="Name / Designation"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                    />
                  </div>
                  <div className="field mb-2">
                    <label htmlFor={`fb-team-${task.id}`}>Team *</label>
                    <select
                      id={`fb-team-${task.id}`}
                      className="select"
                      value={teamRole}
                      onChange={(e) => setTeamRole(e.target.value as TeamRole)}
                    >
                      <option value="Medical Team">Medical Team</option>
                      <option value="Technical Team">Technical Team</option>
                    </select>
                  </div>
                </div>
                <div className="field mb-2">
                  <label htmlFor={`fb-note-${task.id}`}>Task Feedback / Progress Note *</label>
                  <textarea
                    id={`fb-note-${task.id}`}
                    className="textarea"
                    style={{ minHeight: 80 }}
                    required
                    placeholder="Enter feedback, updates, or action notes for this task…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                  {busy ? 'Saving…' : 'Save Feedback'}
                </button>
              </form>

              {feedbackList.length === 0 ? (
                <p className="text-xs muted mb-0">No feedback recorded for {task.id} yet.</p>
              ) : (
                <div className="flex" style={{ flexDirection: 'column', gap: '0.6rem' }}>
                  {feedbackList.map((fb) => (
                    <div
                      key={fb.id}
                      style={{
                        background: '#fff',
                        border: '1px solid var(--g-border)',
                        borderRadius: 8,
                        padding: '0.75rem 0.9rem',
                      }}
                    >
                      <div className="flex justify-between items-center gap-2 mb-1 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="text-xs">{fb.authorName}</strong>
                          <span className={`badge ${fb.teamRole === 'Technical Team' ? 'badge-navy' : 'badge-teal'}`}>
                            {fb.teamRole || 'Medical Team'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs muted">{formatDate(fb.createdAt)}</span>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.2rem 0.45rem' }}
                            aria-label={`Delete feedback by ${fb.authorName}`}
                            onClick={() => deleteFeedback(fb.id)}
                          >
                            <Trash2 size={12} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm mb-0">{fb.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-2">
                <strong className="text-sm">
                  {activeTab === 'Bill'
                    ? 'Bills & Receipts Collection'
                    : activeTab === 'Letter'
                      ? 'Official Letters & Documents Collection'
                      : 'Supporting Photos Collection'}
                </strong>
                <p className="text-xs muted mb-0">
                  Stored separately under <strong>{activeTab}s</strong>. Accepted formats: PNG, JPEG, WebP, or PDF (max 5 MB).
                </p>
              </div>

              <form onSubmit={(e) => submitUpload(activeTab, e)} className="mb-3">
                <div className="grid grid-2 gap-2">
                  <div className="field mb-2">
                    <label htmlFor={`up-title-${task.id}-${activeTab}`}>{activeTab} Title *</label>
                    <input
                      id={`up-title-${task.id}-${activeTab}`}
                      className="input"
                      required
                      placeholder={
                        activeTab === 'Bill'
                          ? 'e.g., Hardware GST Invoice'
                          : activeTab === 'Letter'
                            ? 'e.g., School Permission NOC'
                            : 'e.g., FGD Session Photo'
                      }
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                    />
                  </div>
                  <div className="field mb-2">
                    <label htmlFor={`file-${task.id}-${activeTab}`}>Select File (PNG/JPEG/WebP/PDF) *</label>
                    <input
                      id={`file-${task.id}-${activeTab}`}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      className="input"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
                <div className="field mb-2">
                  <label htmlFor={`up-desc-${task.id}-${activeTab}`}>Description / Reference (optional)</label>
                  <input
                    id={`up-desc-${task.id}-${activeTab}`}
                    className="input"
                    placeholder="Bill number, letter date, or brief note…"
                    value={uploadDesc}
                    onChange={(e) => setUploadDesc(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                  <Upload size={14} aria-hidden="true" />
                  {busy ? 'Uploading…' : `Upload ${activeTab}`}
                </button>
              </form>

              {currentUploads.length === 0 ? (
                <p className="text-xs muted mb-0">
                  No {activeTab.toLowerCase()}s uploaded for {task.id} yet.
                </p>
              ) : (
                <div className="grid grid-2 gap-2">
                  {currentUploads.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        background: '#fff',
                        border: '1px solid var(--g-border)',
                        borderRadius: 8,
                        padding: '0.75rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem',
                      }}
                    >
                      {item.mimeType.startsWith('image/') && (
                        <img
                          src={item.dataUrl}
                          alt={item.title}
                          onClick={() => onPreview(item)}
                          style={{
                            width: '100%',
                            height: 130,
                            objectFit: 'cover',
                            borderRadius: 6,
                            border: '1px solid var(--g-border)',
                            cursor: 'pointer',
                          }}
                        />
                      )}
                      <div>
                        <strong className="text-sm">{item.title}</strong>
                        <div className="text-xs muted">
                          {item.originalName} · {formatSize(item.fileSize)}
                        </div>
                        {item.description && <p className="text-xs mt-1 mb-0">{item.description}</p>}
                        <div className="text-xs muted mt-1">{formatDate(item.createdAt)}</div>
                      </div>
                      <div className="flex gap-2 mt-1">
                        {item.mimeType.startsWith('image/') && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => onPreview(item)}>
                            View
                          </button>
                        )}
                        <a
                          href={item.dataUrl}
                          download={item.originalName}
                          className="btn btn-outline btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          <Download size={13} aria-hidden="true" /> Download
                        </a>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => deleteUpload(item.id)}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}

export function StaffDetailPage({ staffId }: { staffId: string }) {
  const profile = findStaffById(staffId);
  const [records, setRecords] = useState<StaffRecordsPayload>(EMPTY_RECORDS);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<StaffUploadEntry | null>(null);

  async function loadRecords(showSpinner = false) {
    if (!profile) return;
    if (showSpinner) setLoading(true);
    try {
      const data = await apiRequest<StaffRecordsPayload>(`/staff/${profile.id}/records`, { token: null });
      setRecords({
        feedback: data?.feedback || [],
        uploads: {
          bills: data?.uploads?.bills || [],
          letters: data?.uploads?.letters || [],
          photos: data?.uploads?.photos || [],
        },
      });
    } catch {
      setRecords(EMPTY_RECORDS);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords(true);
  }, [staffId]);

  if (!profile) {
    return (
      <section className="section">
        <div className="container">
          <div className="card">
            <h1>Profile Not Found</h1>
            <p className="muted">The requested team member profile was not found.</p>
            <Link to="/team" className="btn btn-primary btn-sm">Back to Team</Link>
          </div>
        </div>
      </section>
    );
  }

  const shortTerm = profile.tasks.filter((t) => t.horizon === 'Short-Term');
  const longTerm = profile.tasks.filter((t) => t.horizon === 'Long-Term');

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Investigators & Research Team', to: '/team' }, { label: profile.name }]} />
      <section className="section">
        <div className="container">
          <Link
            to="/team"
            className="text-sm"
            style={{
              color: 'var(--g-teal)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: '1rem',
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={14} aria-hidden="true" /> Back to Investigators &amp; Research Team
          </Link>

          {/* Profile Header */}
          <div className="card card-navy-accent mb-4" style={{ height: 'auto' }}>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="avatar" style={{ width: 64, height: 64, fontSize: '1.2rem' }} aria-hidden="true">
                {profile.initials}
              </div>
              <div style={{ flex: '1 1 260px' }}>
                <div className="flex flex-wrap gap-1 mb-1">
                  <span className="badge badge-navy">{profile.roleCategory}</span>
                  <span className="badge badge-teal">{profile.institutionShort}</span>
                </div>
                <h1 className="mb-1" style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.05rem)' }}>{profile.name}</h1>
                <p className="text-sm mb-0" style={{ fontWeight: 600 }}>{profile.designation}</p>
                <p className="text-sm muted mb-0">{profile.department}, {profile.institution}</p>
                {profile.email && (
                  <p className="text-sm mt-1 mb-0">
                    <a
                      href={`mailto:${profile.email}`}
                      style={{ color: 'var(--g-teal)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <Mail size={14} aria-hidden="true" />
                      <span>{profile.email}</span>
                    </a>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* About & Job Role */}
          <div className="mb-4">
            <h2 style={{ marginBottom: '0.5rem' }}>About</h2>
            <p style={{ maxWidth: 940, lineHeight: 1.72, color: 'var(--g-text)', marginBottom: '1.5rem' }}>
              {profile.about}
            </p>

            <h2 style={{ marginBottom: '0.5rem' }}>Job Role &amp; Responsibilities</h2>
            <p className="text-sm" style={{ fontWeight: 600, color: 'var(--g-navy)', marginBottom: '0.5rem' }}>
              {profile.jobRole}
            </p>
            <p className="text-xs muted mb-2">{profile.reportingLine}</p>
            <div className="flex flex-wrap gap-1 mb-2">
              {profile.expertise.map((ex) => (
                <span className="badge badge-teal" key={ex}>{ex}</span>
              ))}
            </div>
            <ul className="text-sm" style={{ maxWidth: 940 }}>
              {profile.responsibilities.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            {profile.id === 'velprashanth' && (
              <div className="mt-3">
                <p className="text-sm mb-0" style={{ color: 'var(--g-text)' }}>
                  <strong>Team Member Under Guidance:</strong>{' '}
                  <Link
                    to="/team/sri-bhavatharani"
                    style={{ color: 'var(--g-teal)', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    Ms. Sri Bhavatharani H — Project Research Scientist – I (NM) (View Profile &amp; Tasks)
                  </Link>
                </p>
              </div>
            )}
            {profile.id === 'rajasundari' && (
              <div className="mt-3">
                <p className="text-sm mb-0" style={{ color: 'var(--g-text)' }}>
                  <strong>Team Member Under Guidance:</strong>{' '}
                  <Link
                    to="/team/keerthik-varman"
                    style={{ color: 'var(--g-teal)', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    Mr. Keerthik Varman S — Project Technical Support – II (View Profile &amp; Tasks)
                  </Link>
                </p>
              </div>
            )}
          </div>

          {/* Separate Upload Collection Summary */}
          <div className="grid grid-3 mb-4">
            <div className="card card-accent" style={{ height: 'auto' }}>
              <div className="flex items-center gap-2">
                <Receipt size={18} color="#0f766e" aria-hidden="true" />
                <h3 className="mb-0" style={{ fontSize: '1rem' }}>Bills / Receipts</h3>
              </div>
              <div className="stat-value mt-1">{records.uploads.bills.length}</div>
              <span className="text-xs muted">Separate bill &amp; voucher collection</span>
            </div>
            <div className="card card-navy-accent" style={{ height: 'auto' }}>
              <div className="flex items-center gap-2">
                <FileText size={18} color="#0b2545" aria-hidden="true" />
                <h3 className="mb-0" style={{ fontSize: '1rem' }}>Letters / Docs</h3>
              </div>
              <div className="stat-value mt-1">{records.uploads.letters.length}</div>
              <span className="text-xs muted">Separate official letter collection</span>
            </div>
            <div className="card card-accent" style={{ height: 'auto' }}>
              <div className="flex items-center gap-2">
                <ImageIcon size={18} color="#0f766e" aria-hidden="true" />
                <h3 className="mb-0" style={{ fontSize: '1rem' }}>Photos &amp; Feedback</h3>
              </div>
              <div className="stat-value mt-1">{records.uploads.photos.length + records.feedback.length}</div>
              <span className="text-xs muted">
                {records.uploads.photos.length} photos · {records.feedback.length} feedback notes
              </span>
            </div>
          </div>

          {/* Tasks from Master Task Sheet */}
          <div className="mb-3">
            <h2 className="mb-1">Assigned Tasks ({profile.tasks.length})</h2>
            <p className="text-xs muted mb-0">{profile.sheetLabel}</p>
            {profile.accountabilityNote && (
              <div className="callout mt-2 text-xs">{profile.accountabilityNote}</div>
            )}
          </div>

          {loading ? (
            <p className="muted text-sm">Loading saved feedback and uploads…</p>
          ) : (
            <>
              {shortTerm.length > 0 && (
                <div className="mb-4">
                  <h3 className="mb-2">Short-Term Tasks ({shortTerm.length})</h3>
                  <div className="flex" style={{ flexDirection: 'column', gap: '0.9rem' }}>
                    {shortTerm.map((t) => (
                      <TaskCard
                        key={t.id}
                        staffId={profile.id}
                        task={t}
                        feedbackList={records.feedback.filter((f) => f.taskId === t.id)}
                        billsList={records.uploads.bills.filter((u) => u.taskId === t.id)}
                        lettersList={records.uploads.letters.filter((u) => u.taskId === t.id)}
                        photosList={records.uploads.photos.filter((u) => u.taskId === t.id)}
                        onReload={loadRecords}
                        onPreview={setPreview}
                      />
                    ))}
                  </div>
                </div>
              )}

              {longTerm.length > 0 && (
                <div>
                  <h3 className="mb-2">Long-Term Tasks ({longTerm.length})</h3>
                  <div className="flex" style={{ flexDirection: 'column', gap: '0.9rem' }}>
                    {longTerm.map((t) => (
                      <TaskCard
                        key={t.id}
                        staffId={profile.id}
                        task={t}
                        feedbackList={records.feedback.filter((f) => f.taskId === t.id)}
                        billsList={records.uploads.bills.filter((u) => u.taskId === t.id)}
                        lettersList={records.uploads.letters.filter((u) => u.taskId === t.id)}
                        photosList={records.uploads.photos.filter((u) => u.taskId === t.id)}
                        onReload={loadRecords}
                        onPreview={setPreview}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {preview && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setPreview(null)}>
              <div className="modal-panel modal-panel-wide" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <span className="badge badge-teal mb-1">{preview.category}</span>
                    <h3 className="mb-0">{preview.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    aria-label="Close preview"
                    onClick={() => setPreview(null)}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <img
                  src={preview.dataUrl}
                  alt={preview.title}
                  style={{ width: '100%', maxHeight: '68vh', objectFit: 'contain', borderRadius: 8, background: 'var(--g-surface-alt)' }}
                />
                {preview.description && <p className="text-sm mt-2 mb-0">{preview.description}</p>}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
