import React, { useState } from 'react';
import {
  Download,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Receipt,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../lib/api';

export type EventProgressStatus = 'Pending' | 'Ongoing' | 'Completed';
export type EventUploadCategory = 'Photo' | 'Bill' | 'Letter';
export type TeamRole = 'Medical Team' | 'Technical Team';
type PanelTab = 'none' | 'feedback' | EventUploadCategory;

export interface TimelineFeedbackItem {
  id: string;
  eventId: string;
  authorName: string;
  teamRole?: TeamRole;
  note: string;
  createdAt: string;
}

export interface TimelineUploadItem {
  id: string;
  eventId: string;
  category: EventUploadCategory;
  title: string;
  description: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  dataUrl: string;
  createdAt: string;
}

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

export function eventStatusBadgeClass(status: EventProgressStatus): string {
  if (status === 'Completed') return 'badge badge-ok';
  if (status === 'Ongoing') return 'badge badge-teal';
  return 'badge badge-warn';
}

export function EventActivityControls({
  eventId,
  status,
  feedbackList,
  uploadsList,
  onReload,
  onPreview,
}: {
  eventId: string;
  status: EventProgressStatus;
  feedbackList: TimelineFeedbackItem[];
  uploadsList: TimelineUploadItem[];
  onReload: () => Promise<void>;
  onPreview: (item: TimelineUploadItem) => void;
}) {
  const [activeTab, setActiveTab] = useState<PanelTab>('none');
  const [authorName, setAuthorName] = useState('');
  const [teamRole, setTeamRole] = useState<TeamRole>('Medical Team');
  const [note, setNote] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; dataUrl: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const photos = uploadsList.filter((u) => u.category === 'Photo');
  const bills = uploadsList.filter((u) => u.category === 'Bill');
  const letters = uploadsList.filter((u) => u.category === 'Letter');

  const toggleTab = (tab: PanelTab) => {
    setError('');
    setSuccess('');
    setActiveTab((prev) => (prev === tab ? 'none' : tab));
  };

  async function handleStatusChange(nextStatus: EventProgressStatus) {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/timeline/${eventId}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setSuccess(`Status updated to ${nextStatus}.`);
      await onReload();
    } catch (err: any) {
      setError(err?.message || 'Could not update status.');
    } finally {
      setBusy(false);
    }
  }

  async function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/timeline/${eventId}/feedback`, {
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
    if (!window.confirm('Delete this feedback note?')) return;
    setError('');
    try {
      await apiRequest(`/timeline/feedback/${id}`, { method: 'DELETE' });
      await onReload();
    } catch (err: any) {
      setError(err?.message || 'Could not delete feedback.');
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

  async function submitUpload(category: EventUploadCategory, e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a PNG, JPEG, WebP, or PDF file.');
      return;
    }
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/timeline/${eventId}/uploads`, {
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
      const input = document.getElementById(`ev-file-${eventId}-${category}`) as HTMLInputElement | null;
      if (input) input.value = '';
      setSuccess(`${category} uploaded successfully.`);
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
      await apiRequest(`/timeline/uploads/${id}`, { method: 'DELETE' });
      await onReload();
    } catch (err: any) {
      setError(err?.message || 'Could not delete file.');
    }
  }

  const currentUploads =
    activeTab === 'Photo' ? photos : activeTab === 'Bill' ? bills : activeTab === 'Letter' ? letters : [];

  return (
    <div style={{ borderTop: '1px solid var(--g-border)', marginTop: '1rem', paddingTop: '0.9rem' }}>
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div className="flex flex-wrap gap-2">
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
            className={`filter-pill ${activeTab === 'Photo' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => toggleTab('Photo')}
          >
            <ImageIcon size={14} aria-hidden="true" />
            Photos ({photos.length})
          </button>

          <button
            type="button"
            className={`filter-pill ${activeTab === 'Bill' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => toggleTab('Bill')}
          >
            <Receipt size={14} aria-hidden="true" />
            Bills ({bills.length})
          </button>

          <button
            type="button"
            className={`filter-pill ${activeTab === 'Letter' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => toggleTab('Letter')}
          >
            <FileText size={14} aria-hidden="true" />
            Letters ({letters.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor={`ev-status-${eventId}`} className="text-xs muted" style={{ fontWeight: 600 }}>
            Status:
          </label>
          <select
            id={`ev-status-${eventId}`}
            className="select"
            style={{ width: 'auto', padding: '0.32rem 0.65rem', fontSize: '0.84rem' }}
            value={status}
            disabled={busy}
            onChange={(e) => handleStatusChange(e.target.value as EventProgressStatus)}
          >
            <option value="Pending">Pending</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {error && <div className="callout callout-warn mt-2 text-xs">{error}</div>}
      {success && <div className="callout callout-ok mt-2 text-xs">{success}</div>}

      {activeTab !== 'none' && (
        <div
          className="mt-3"
          style={{
            background: '#fff',
            border: '1px solid var(--g-border)',
            borderRadius: 'var(--g-radius)',
            padding: '1rem',
          }}
        >
          {activeTab === 'feedback' ? (
            <>
              <form onSubmit={submitFeedback} className="mb-3">
                <div className="grid grid-2 gap-2">
                  <div className="field mb-2">
                    <label htmlFor={`ev-fb-name-${eventId}`}>Submitted By *</label>
                    <input
                      id={`ev-fb-name-${eventId}`}
                      className="input"
                      required
                      placeholder="Name / Team"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                    />
                  </div>
                  <div className="field mb-2">
                    <label htmlFor={`ev-fb-team-${eventId}`}>Team *</label>
                    <select
                      id={`ev-fb-team-${eventId}`}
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
                  <label htmlFor={`ev-fb-note-${eventId}`}>Event Feedback *</label>
                  <textarea
                    id={`ev-fb-note-${eventId}`}
                    className="textarea"
                    style={{ minHeight: 78 }}
                    required
                    placeholder="Share feedback, notes, or follow-up actions for this event…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                  {busy ? 'Saving…' : 'Save Feedback'}
                </button>
              </form>

              {feedbackList.length === 0 ? (
                <p className="text-xs muted mb-0">No feedback recorded for this event yet.</p>
              ) : (
                <div className="flex" style={{ flexDirection: 'column', gap: '0.6rem' }}>
                  {feedbackList.map((fb) => (
                    <div
                      key={fb.id}
                      style={{
                        background: 'var(--g-bg)',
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
                  {activeTab === 'Photo'
                    ? 'Event Photos'
                    : activeTab === 'Bill'
                      ? 'Event Bills & Receipts'
                      : 'Event Letters & Documents'}
                </strong>
                <p className="text-xs muted mb-0">
                  Stored separately under <strong>{activeTab}s</strong>. Accepted: PNG, JPEG, WebP, or PDF (max 5 MB).
                </p>
              </div>

              <form onSubmit={(e) => submitUpload(activeTab, e)} className="mb-3">
                <div className="grid grid-2 gap-2">
                  <div className="field mb-2">
                    <label htmlFor={`ev-up-title-${eventId}-${activeTab}`}>{activeTab} Title *</label>
                    <input
                      id={`ev-up-title-${eventId}-${activeTab}`}
                      className="input"
                      required
                      placeholder={
                        activeTab === 'Photo'
                          ? 'e.g., FGD Discussion Photo'
                          : activeTab === 'Bill'
                            ? 'e.g., Venue Catering Bill'
                            : 'e.g., School Permission Letter'
                      }
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                    />
                  </div>
                  <div className="field mb-2">
                    <label htmlFor={`ev-file-${eventId}-${activeTab}`}>Select File (PNG/JPEG/WebP/PDF) *</label>
                    <input
                      id={`ev-file-${eventId}-${activeTab}`}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      className="input"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
                <div className="field mb-2">
                  <label htmlFor={`ev-up-desc-${eventId}-${activeTab}`}>Description (optional)</label>
                  <input
                    id={`ev-up-desc-${eventId}-${activeTab}`}
                    className="input"
                    placeholder="Brief caption or reference number…"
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
                <p className="text-xs muted mb-0">No {activeTab.toLowerCase()}s uploaded for this event yet.</p>
              ) : (
                <div className="grid grid-2 gap-2">
                  {currentUploads.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        background: 'var(--g-bg)',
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
    </div>
  );
}
