import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  Download,
  Edit3,
  FileText,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Plus,
  Receipt,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Breadcrumbs } from '../components/SiteLayout';
import { Link } from '../components/Router';
import { apiRequest } from '../lib/api';
import { findStaffById } from '../data/staffTasksData';
import { TIMELINE_ITEMS } from '../data/garimaData';

type ViewTab = 'feedback' | 'photos' | 'bills' | 'letters' | 'upcoming';
type SourceType = 'task' | 'event' | 'gallery';
type TeamRole = 'Medical Team' | 'Technical Team';
type PostedEventStatus = 'Upcoming' | 'Completed' | 'Cancelled';

interface ViewFeedbackItem {
  id: string;
  sourceType: 'task' | 'event';
  staffId: string | null;
  refId: string;
  authorName: string;
  teamRole: TeamRole;
  note: string;
  createdAt: string;
}

interface ViewUploadItem {
  id: string;
  sourceType: SourceType;
  staffId: string | null;
  refId: string;
  category: 'Photo' | 'Bill' | 'Letter';
  title: string;
  description: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  dataUrl: string;
  location?: string | null;
  eventDate?: string | null;
  createdAt: string;
}

interface PostedEventItem {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  location: string | null;
  status: PostedEventStatus;
  createdAt: string;
  updatedAt: string;
}

interface ViewSummaryResponse {
  counts: {
    feedback: number;
    photos: number;
    bills: number;
    letters: number;
    upcomingEvents: number;
    totalPostedEvents?: number;
  };
  upcomingEvents: PostedEventItem[];
  feedback: ViewFeedbackItem[];
  photos: ViewUploadItem[];
  bills: ViewUploadItem[];
  letters: ViewUploadItem[];
}

const EMPTY_VIEW: ViewSummaryResponse = {
  counts: { feedback: 0, photos: 0, bills: 0, letters: 0, upcomingEvents: 0 },
  upcomingEvents: [],
  feedback: [],
  photos: [],
  bills: [],
  letters: [],
};

function readInitialTab(): ViewTab {
  try {
    const t = new URLSearchParams(window.location.search).get('tab');
    if (t === 'feedback' || t === 'photos' || t === 'bills' || t === 'letters' || t === 'upcoming') {
      return t;
    }
  } catch {
    // ignore
  }
  return 'feedback';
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

function formatEventDate(ymd: string): string {
  try {
    const d = new Date(`${ymd}T00:00:00`);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return ymd;
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sourceLabel(sourceType: SourceType, staffId: string | null, refId: string): { text: string; to: string } {
  if (sourceType === 'task') {
    const member = staffId ? findStaffById(staffId) : undefined;
    return {
      text: `Task · ${member ? member.shortName : staffId || 'Team'} (${refId})`,
      to: staffId ? `/team/${staffId}` : '/team',
    };
  }
  if (sourceType === 'event') {
    const ev = TIMELINE_ITEMS.find((t) => t.id === refId);
    return {
      text: `Event · ${ev ? ev.title : refId}`,
      to: '/timeline',
    };
  }
  return { text: `Gallery · ${refId}`, to: '/resources' };
}

export function ViewArchivePage() {
  const [data, setData] = useState<ViewSummaryResponse>(EMPTY_VIEW);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<ViewTab>(readInitialTab);
  const [sourceFilter, setSourceFilter] = useState<'all' | SourceType>('all');
  const [teamFilter, setTeamFilter] = useState<'all' | TeamRole>('all');
  const [eventStatusFilter, setEventStatusFilter] = useState<'all' | PostedEventStatus>('all');
  const [query, setQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Preview lightbox
  const [preview, setPreview] = useState<ViewUploadItem | null>(null);

  // Edit Feedback modal
  const [editingFb, setEditingFb] = useState<ViewFeedbackItem | null>(null);
  const [fbAuthor, setFbAuthor] = useState('');
  const [fbTeam, setFbTeam] = useState<TeamRole>('Medical Team');
  const [fbNote, setFbNote] = useState('');

  // Edit Upload / Gallery modal
  const [editingUp, setEditingUp] = useState<ViewUploadItem | null>(null);
  const [upTitle, setUpTitle] = useState('');
  const [upDesc, setUpDesc] = useState('');
  const [upCat, setUpCat] = useState<'Photo' | 'Bill' | 'Letter'>('Photo');

  // Add / Edit Upcoming Event modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEv, setEditingEv] = useState<PostedEventItem | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('');
  const [evLocation, setEvLocation] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evStatus, setEvStatus] = useState<PostedEventStatus>('Upcoming');

  const [saving, setSaving] = useState(false);

  async function load(showSpinner = false) {
    if (showSpinner) setLoading(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<ViewSummaryResponse>('/view/summary', { token: null });
      setData(res || EMPTY_VIEW);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load records from database.');
    } finally {
      if (showSpinner) setLoading(false);
    }
  }

  useEffect(() => {
    load(true);
  }, []);

  const q = query.trim().toLowerCase();

  const filteredFeedback = useMemo(
    () =>
      data.feedback.filter((item) => {
        if (sourceFilter !== 'all' && item.sourceType !== sourceFilter) return false;
        if (teamFilter !== 'all' && (item.teamRole || 'Medical Team') !== teamFilter) return false;
        if (!q) return true;
        return (
          item.authorName.toLowerCase().includes(q) ||
          item.note.toLowerCase().includes(q) ||
          item.refId.toLowerCase().includes(q) ||
          (item.teamRole || '').toLowerCase().includes(q)
        );
      }),
    [data.feedback, sourceFilter, teamFilter, q],
  );

  const filteredEvents = useMemo(
    () =>
      (data.upcomingEvents || []).filter((ev) => {
        if (eventStatusFilter !== 'all' && ev.status !== eventStatusFilter) return false;
        if (!q) return true;
        return (
          ev.title.toLowerCase().includes(q) ||
          (ev.description || '').toLowerCase().includes(q) ||
          (ev.location || '').toLowerCase().includes(q)
        );
      }),
    [data.upcomingEvents, eventStatusFilter, q],
  );

  const filterUploads = (list: ViewUploadItem[]) =>
    list.filter((item) => {
      if (sourceFilter !== 'all' && item.sourceType !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        item.originalName.toLowerCase().includes(q) ||
        item.refId.toLowerCase().includes(q)
      );
    });

  const currentUploads = useMemo(() => {
    if (tab === 'photos') return filterUploads(data.photos);
    if (tab === 'bills') return filterUploads(data.bills);
    if (tab === 'letters') return filterUploads(data.letters);
    return [];
  }, [tab, data.photos, data.bills, data.letters, sourceFilter, q]);

  function openEditFeedback(item: ViewFeedbackItem) {
    setEditingFb(item);
    setFbAuthor(item.authorName);
    setFbTeam(item.teamRole || 'Medical Team');
    setFbNote(item.note);
  }

  async function saveFeedbackEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingFb) return;
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const url =
        editingFb.sourceType === 'task'
          ? `/staff/feedback/${editingFb.id}`
          : `/timeline/feedback/${editingFb.id}`;
      await apiRequest(url, {
        method: 'PATCH',
        body: { authorName: fbAuthor, teamRole: fbTeam, note: fbNote },
      });
      setEditingFb(null);
      setStatusMsg('Feedback updated successfully.');
      await load(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update feedback.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteFeedback(item: ViewFeedbackItem) {
    if (!window.confirm(`Delete feedback by ${item.authorName}?`)) return;
    setErrorMsg('');
    setStatusMsg('');
    try {
      const url =
        item.sourceType === 'task'
          ? `/staff/feedback/${item.id}`
          : `/timeline/feedback/${item.id}`;
      await apiRequest(url, { method: 'DELETE' });
      setStatusMsg('Feedback deleted.');
      await load(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to delete feedback.');
    }
  }

  function openEditUpload(item: ViewUploadItem) {
    setEditingUp(item);
    setUpTitle(item.title);
    setUpDesc(item.description || '');
    setUpCat(item.category);
  }

  async function saveUploadEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUp) return;
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      if (editingUp.sourceType === 'gallery') {
        await apiRequest(`/gallery/${editingUp.id}`, {
          method: 'PATCH',
          body: { title: upTitle, description: upDesc },
        });
      } else {
        const url =
          editingUp.sourceType === 'task'
            ? `/staff/uploads/${editingUp.id}`
            : `/timeline/uploads/${editingUp.id}`;
        await apiRequest(url, {
          method: 'PATCH',
          body: { title: upTitle, description: upDesc, category: upCat },
        });
      }
      setEditingUp(null);
      setStatusMsg('Record updated successfully.');
      await load(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update record.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteUpload(item: ViewUploadItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setErrorMsg('');
    setStatusMsg('');
    try {
      const url =
        item.sourceType === 'gallery'
          ? `/gallery/${item.id}`
          : item.sourceType === 'task'
            ? `/staff/uploads/${item.id}`
            : `/timeline/uploads/${item.id}`;
      await apiRequest(url, { method: 'DELETE' });
      setStatusMsg('File deleted.');
      await load(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to delete file.');
    }
  }

  function openCreateEvent() {
    setEditingEv(null);
    setEvTitle('');
    setEvDate('');
    setEvLocation('');
    setEvDesc('');
    setEvStatus('Upcoming');
    setEventModalOpen(true);
  }

  function openEditEvent(ev: PostedEventItem) {
    setEditingEv(ev);
    setEvTitle(ev.title);
    setEvDate(ev.eventDate);
    setEvLocation(ev.location || '');
    setEvDesc(ev.description || '');
    setEvStatus(ev.status);
    setEventModalOpen(true);
  }

  async function saveEvent(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const body = {
        title: evTitle,
        eventDate: evDate,
        location: evLocation,
        description: evDesc,
        status: evStatus,
      };
      if (editingEv) {
        await apiRequest(`/view/upcoming-events/${editingEv.id}`, { method: 'PATCH', body });
        setStatusMsg('Upcoming event updated.');
      } else {
        await apiRequest('/view/upcoming-events', { method: 'POST', body });
        setStatusMsg('Upcoming event posted and synced with Dashboard.');
      }
      setEventModalOpen(false);
      await load(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save event.');
    } finally {
      setSaving(false);
    }
  }

  async function changeEventStatus(ev: PostedEventItem, nextStatus: PostedEventStatus) {
    setErrorMsg('');
    setStatusMsg('');
    try {
      await apiRequest(`/view/upcoming-events/${ev.id}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setStatusMsg(`Event status updated to ${nextStatus}.`);
      await load(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update event status.');
    }
  }

  async function deleteEvent(ev: PostedEventItem) {
    if (!window.confirm(`Delete event "${ev.title}"?`)) return;
    setErrorMsg('');
    setStatusMsg('');
    try {
      await apiRequest(`/view/upcoming-events/${ev.id}`, { method: 'DELETE' });
      setStatusMsg('Event deleted.');
      await load(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to delete event.');
    }
  }

  return (
    <>
      <Breadcrumbs trail={[{ label: 'View' }]} />
      <section className="section">
        <div className="container">
          <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
            <h1 className="mb-0">Collected Records</h1>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setTab('upcoming');
                openCreateEvent();
              }}
            >
              <Plus size={15} aria-hidden="true" /> Add Upcoming Event
            </button>
          </div>

          {/* Summary Count Cards (5 separate sections) */}
          <div
            className="mb-4"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
              gap: '1rem',
            }}
          >
            <button
              type="button"
              className="stats-card"
              onClick={() => { setTab('upcoming'); }}
              style={{ textAlign: 'left', cursor: 'pointer', borderColor: tab === 'upcoming' ? 'var(--g-teal)' : undefined }}
            >
              <div className="stats-card-top">
                <span className="stats-icon-badge"><CalendarClock size={19} aria-hidden="true" /></span>
              </div>
              <div className="stats-card-value">{data.counts.upcomingEvents}</div>
              <div className="stats-card-label">Upcoming Events</div>
            </button>

            <button
              type="button"
              className="stats-card"
              onClick={() => { setTab('feedback'); setSourceFilter('all'); }}
              style={{ textAlign: 'left', cursor: 'pointer', borderColor: tab === 'feedback' ? 'var(--g-teal)' : undefined }}
            >
              <div className="stats-card-top">
                <span className="stats-icon-badge"><MessageSquare size={19} aria-hidden="true" /></span>
              </div>
              <div className="stats-card-value">{data.counts.feedback}</div>
              <div className="stats-card-label">Feedback</div>
            </button>

            <button
              type="button"
              className="stats-card"
              onClick={() => { setTab('photos'); setSourceFilter('all'); }}
              style={{ textAlign: 'left', cursor: 'pointer', borderColor: tab === 'photos' ? 'var(--g-teal)' : undefined }}
            >
              <div className="stats-card-top">
                <span className="stats-icon-badge"><ImageIcon size={19} aria-hidden="true" /></span>
              </div>
              <div className="stats-card-value">{data.counts.photos}</div>
              <div className="stats-card-label">Photos Collected</div>
            </button>

            <button
              type="button"
              className="stats-card"
              onClick={() => { setTab('bills'); setSourceFilter('all'); }}
              style={{ textAlign: 'left', cursor: 'pointer', borderColor: tab === 'bills' ? 'var(--g-teal)' : undefined }}
            >
              <div className="stats-card-top">
                <span className="stats-icon-badge"><Receipt size={19} aria-hidden="true" /></span>
              </div>
              <div className="stats-card-value">{data.counts.bills}</div>
              <div className="stats-card-label">Bills</div>
            </button>

            <button
              type="button"
              className="stats-card"
              onClick={() => { setTab('letters'); setSourceFilter('all'); }}
              style={{ textAlign: 'left', cursor: 'pointer', borderColor: tab === 'letters' ? 'var(--g-teal)' : undefined }}
            >
              <div className="stats-card-top">
                <span className="stats-icon-badge"><FileText size={19} aria-hidden="true" /></span>
              </div>
              <div className="stats-card-value">{data.counts.letters}</div>
              <div className="stats-card-label">Letters &amp; Docs</div>
            </button>
          </div>

          {statusMsg && <div className="callout callout-ok mb-3 text-sm">{statusMsg}</div>}
          {errorMsg && <div className="callout callout-warn mb-3 text-sm">{errorMsg}</div>}

          {/* Main Category Tabs */}
          <div className="filter-bar">
            {([
              { id: 'upcoming', label: `Upcoming Events (${data.upcomingEvents?.length ?? 0})` },
              { id: 'feedback', label: `Feedback (${data.counts.feedback})` },
              { id: 'photos', label: `Photos Collected (${data.counts.photos})` },
              { id: 'bills', label: `Bills (${data.counts.bills})` },
              { id: 'letters', label: `Letters & Docs (${data.counts.letters})` },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`filter-pill ${tab === t.id ? 'active' : ''}`}
                onClick={() => {
                  setTab(t.id);
                  setSourceFilter('all');
                }}
              >
                {t.label}
              </button>
            ))}

            <div style={{ marginLeft: 'auto', minWidth: 220, flex: '1 1 220px', maxWidth: 320, position: 'relative' }}>
              <Search size={15} aria-hidden="true" style={{ position: 'absolute', left: 10, top: 12, color: '#64748b' }} />
              <input
                type="search"
                className="input"
                style={{ paddingLeft: 34 }}
                placeholder="Search records…"
                aria-label="Search collected records"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Secondary Filters */}
          {tab === 'upcoming' ? (
            <div className="filter-bar" style={{ marginTop: '-0.75rem' }}>
              <span className="text-xs muted" style={{ fontWeight: 600 }}>Status:</span>
              {(['all', 'Upcoming', 'Completed', 'Cancelled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${eventStatusFilter === st ? 'active' : ''}`}
                  onClick={() => setEventStatusFilter(st)}
                >
                  {st === 'all' ? 'All Statuses' : st}
                </button>
              ))}
            </div>
          ) : (
            <div className="filter-bar" style={{ marginTop: '-0.75rem' }}>
              <span className="text-xs muted" style={{ fontWeight: 600 }}>Source:</span>
              {(['all', 'task', 'event', ...(tab === 'photos' ? ['gallery'] : [])] as Array<'all' | SourceType>).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`filter-pill ${sourceFilter === s ? 'active' : ''}`}
                  onClick={() => setSourceFilter(s)}
                >
                  {s === 'all' ? 'All Sources' : s === 'task' ? 'Tasks' : s === 'event' ? 'Events' : 'Gallery'}
                </button>
              ))}

              {tab === 'feedback' && (
                <>
                  <span className="text-xs muted" style={{ fontWeight: 600, marginLeft: '0.75rem' }}>Team:</span>
                  {(['all', 'Medical Team', 'Technical Team'] as const).map((tm) => (
                    <button
                      key={tm}
                      type="button"
                      className={`filter-pill ${teamFilter === tm ? 'active' : ''}`}
                      onClick={() => setTeamFilter(tm)}
                    >
                      {tm === 'all' ? 'All Teams' : tm}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}

          {loading ? (
            <div className="card"><p className="muted mb-0">Loading records from database…</p></div>
          ) : tab === 'upcoming' ? (
            filteredEvents.length === 0 ? (
              <div className="card">
                <p className="muted mb-2">No upcoming events posted yet.</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={openCreateEvent}>
                  <Plus size={14} aria-hidden="true" /> Post First Upcoming Event
                </button>
              </div>
            ) : (
              <div className="flex" style={{ flexDirection: 'column', gap: '0.85rem' }}>
                {filteredEvents.map((ev) => (
                  <article className="card card-accent" key={ev.id} style={{ height: 'auto' }}>
                    <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="mb-0" style={{ fontSize: '1.08rem' }}>{ev.title}</h3>
                        <span
                          className={`badge ${
                            ev.status === 'Completed'
                              ? 'badge-ok'
                              : ev.status === 'Cancelled'
                                ? 'badge-slate'
                                : 'badge-teal'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                      <span className="badge badge-navy" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={12} aria-hidden="true" />
                        {formatEventDate(ev.eventDate)}
                      </span>
                    </div>

                    {ev.description && <p className="text-sm mb-2">{ev.description}</p>}
                    {ev.location && (
                      <p className="text-xs muted mb-2" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <MapPin size={13} aria-hidden="true" />
                        <span>{ev.location}</span>
                      </p>
                    )}

                    <div
                      className="flex justify-between items-center flex-wrap gap-2"
                      style={{ borderTop: '1px solid var(--g-border)', paddingTop: '0.65rem' }}
                    >
                      <div className="flex gap-2">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditEvent(ev)}>
                          <Edit3 size={13} aria-hidden="true" /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          aria-label={`Delete ${ev.title}`}
                          onClick={() => deleteEvent(ev)}
                        >
                          <Trash2 size={13} aria-hidden="true" /> Delete
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <label htmlFor={`view-ev-st-${ev.id}`} className="text-xs muted">Status:</label>
                        <select
                          id={`view-ev-st-${ev.id}`}
                          className="select"
                          style={{ width: 'auto', padding: '0.28rem 0.6rem', fontSize: '0.82rem' }}
                          value={ev.status}
                          onChange={(e) => changeEventStatus(ev, e.target.value as PostedEventStatus)}
                        >
                          <option value="Upcoming">Upcoming</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : tab === 'feedback' ? (
            filteredFeedback.length === 0 ? (
              <div className="card"><p className="muted mb-0">No feedback entries recorded yet from Tasks or Events.</p></div>
            ) : (
              <div className="flex" style={{ flexDirection: 'column', gap: '0.85rem' }}>
                {filteredFeedback.map((item) => {
                  const src = sourceLabel(item.sourceType, item.staffId, item.refId);
                  return (
                    <article className="card card-accent" key={`${item.sourceType}-${item.id}`} style={{ height: 'auto' }}>
                      <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong style={{ color: 'var(--g-navy)' }}>{item.authorName}</strong>
                          <span className={`badge ${item.teamRole === 'Technical Team' ? 'badge-navy' : 'badge-teal'}`}>
                            {item.teamRole || 'Medical Team'}
                          </span>
                          <Link to={src.to} className="badge badge-slate" style={{ textDecoration: 'none' }}>
                            {src.text}
                          </Link>
                        </div>
                        <span className="text-xs muted">{formatDate(item.createdAt)}</span>
                      </div>

                      <p className="text-sm mb-2">{item.note}</p>

                      <div className="flex gap-2" style={{ borderTop: '1px solid var(--g-border)', paddingTop: '0.65rem' }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditFeedback(item)}>
                          <Edit3 size={13} aria-hidden="true" /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          aria-label={`Delete feedback by ${item.authorName}`}
                          onClick={() => deleteFeedback(item)}
                        >
                          <Trash2 size={13} aria-hidden="true" /> Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : currentUploads.length === 0 ? (
            <div className="card">
              <p className="muted mb-0">
                No {tab === 'photos' ? 'photos' : tab === 'bills' ? 'bills' : 'letters or documents'} collected yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-3">
              {currentUploads.map((item) => {
                const src = sourceLabel(item.sourceType, item.staffId, item.refId);
                return (
                  <article className="card card-accent" key={`${item.sourceType}-${item.id}`}>
                    {item.mimeType.startsWith('image/') && (
                      <img
                        src={item.dataUrl}
                        alt={item.title}
                        onClick={() => setPreview(item)}
                        style={{
                          width: '100%',
                          height: 160,
                          objectFit: 'cover',
                          borderRadius: 8,
                          border: '1px solid var(--g-border)',
                          marginBottom: '0.75rem',
                          cursor: 'pointer',
                        }}
                      />
                    )}
                    <div className="flex flex-wrap gap-1 mb-1">
                      <span className="badge badge-teal">{item.category}</span>
                      <Link to={src.to} className="badge badge-slate" style={{ textDecoration: 'none' }}>
                        {src.text}
                      </Link>
                    </div>
                    <h3 style={{ fontSize: '1.02rem', marginBottom: '0.25rem' }}>{item.title}</h3>
                    {item.description && <p className="text-xs mb-1">{item.description}</p>}
                    <p className="text-xs muted mb-2">
                      {item.originalName} · {formatSize(item.fileSize)} · {formatDate(item.createdAt)}
                    </p>
                    <div className="flex flex-wrap gap-1 card-footer-action" style={{ paddingTop: '0.5rem' }}>
                      {item.mimeType.startsWith('image/') && (
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreview(item)}>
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
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditUpload(item)}>
                        <Edit3 size={13} aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => deleteUpload(item)}
                      >
                        <Trash2 size={13} aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Add / Edit Upcoming Event Modal */}
          {eventModalOpen && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEventModalOpen(false)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="mb-0" style={{ fontSize: '1.25rem' }}>
                    {editingEv ? 'Edit Upcoming Event' : 'Add Upcoming Event'}
                  </h2>
                  <button type="button" className="btn btn-outline btn-sm" aria-label="Close modal" onClick={() => setEventModalOpen(false)}>
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <form onSubmit={saveEvent}>
                  <div className="field">
                    <label htmlFor="ev-post-title">Event Title *</label>
                    <input id="ev-post-title" className="input" required value={evTitle} onChange={(e) => setEvTitle(e.target.value)} />
                  </div>
                  <div className="grid grid-2 gap-2">
                    <div className="field">
                      <label htmlFor="ev-post-date">Scheduled Date *</label>
                      <input id="ev-post-date" type="date" className="input" required value={evDate} onChange={(e) => setEvDate(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="ev-post-status">Status</label>
                      <select id="ev-post-status" className="select" value={evStatus} onChange={(e) => setEvStatus(e.target.value as PostedEventStatus)}>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="ev-post-loc">Location / Venue</label>
                    <input id="ev-post-loc" className="input" placeholder="School / Hall / Online" value={evLocation} onChange={(e) => setEvLocation(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="ev-post-desc">Description</label>
                    <textarea id="ev-post-desc" className="textarea" value={evDesc} onChange={(e) => setEvDesc(e.target.value)} />
                  </div>
                  <div className="flex justify-between gap-2">
                    <button type="button" className="btn btn-outline" onClick={() => setEventModalOpen(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Saving…' : editingEv ? 'Update Event' : 'Post Event'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Feedback Modal */}
          {editingFb && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEditingFb(null)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="mb-0" style={{ fontSize: '1.25rem' }}>Edit Feedback</h2>
                  <button type="button" className="btn btn-outline btn-sm" aria-label="Close modal" onClick={() => setEditingFb(null)}>
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <form onSubmit={saveFeedbackEdit}>
                  <div className="grid grid-2 gap-2">
                    <div className="field">
                      <label htmlFor="edit-fb-author">Submitted By *</label>
                      <input id="edit-fb-author" className="input" required value={fbAuthor} onChange={(e) => setFbAuthor(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="edit-fb-team">Team *</label>
                      <select id="edit-fb-team" className="select" value={fbTeam} onChange={(e) => setFbTeam(e.target.value as TeamRole)}>
                        <option value="Medical Team">Medical Team</option>
                        <option value="Technical Team">Technical Team</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="edit-fb-note">Feedback *</label>
                    <textarea id="edit-fb-note" className="textarea" required value={fbNote} onChange={(e) => setFbNote(e.target.value)} />
                  </div>
                  <div className="flex justify-between gap-2">
                    <button type="button" className="btn btn-outline" onClick={() => setEditingFb(null)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Upload / Gallery Modal */}
          {editingUp && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEditingUp(null)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="mb-0" style={{ fontSize: '1.25rem' }}>Edit Record</h2>
                  <button type="button" className="btn btn-outline btn-sm" aria-label="Close modal" onClick={() => setEditingUp(null)}>
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <form onSubmit={saveUploadEdit}>
                  <div className="field">
                    <label htmlFor="edit-up-title">Title *</label>
                    <input id="edit-up-title" className="input" required value={upTitle} onChange={(e) => setUpTitle(e.target.value)} />
                  </div>
                  {editingUp.sourceType !== 'gallery' && (
                    <div className="field">
                      <label htmlFor="edit-up-cat">Collection</label>
                      <select id="edit-up-cat" className="select" value={upCat} onChange={(e) => setUpCat(e.target.value as 'Photo' | 'Bill' | 'Letter')}>
                        <option value="Photo">Photos Collected</option>
                        <option value="Bill">Bills</option>
                        <option value="Letter">Letters &amp; Docs</option>
                      </select>
                    </div>
                  )}
                  <div className="field">
                    <label htmlFor="edit-up-desc">Description</label>
                    <textarea id="edit-up-desc" className="textarea" value={upDesc} onChange={(e) => setUpDesc(e.target.value)} />
                  </div>
                  <div className="flex justify-between gap-2">
                    <button type="button" className="btn btn-outline" onClick={() => setEditingUp(null)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Lightbox Preview */}
          {preview && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setPreview(null)}>
              <div className="modal-panel modal-panel-wide" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <span className="badge badge-teal mb-1">{preview.category}</span>
                    <h3 className="mb-0">{preview.title}</h3>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" aria-label="Close preview" onClick={() => setPreview(null)}>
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
