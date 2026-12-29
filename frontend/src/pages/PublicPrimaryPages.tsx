import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Lock,
  Search,
  Users,
  X,
  Stethoscope,
} from 'lucide-react';
import {
  INSTRUMENTS,
  INVESTIGATORS,
  Investigator,
  PRIOR_PILOT_STUDY,
  PROJECT_META,
  TIMELINE_ITEMS,
} from '../data/garimaData';
import {
  APPENDIX_C_DECISIONS,
  CORE_EVENTS,
  DOMAIN_SERVICES,
  GALLERY_DIAGRAMS,
  PROJECTION_MATRIX,
  TECH_STACK_BASELINE,
} from '../data/architectureData';
import { Breadcrumbs } from '../components/SiteLayout';
import { Link } from '../components/Router';
import { DiagramSvg } from '../components/ArchitectureDiagrams';
import { ProjectStatsDashboard } from '../components/ProjectStatsDashboard';
import { STAFF_PROFILES } from '../data/staffTasksData';
import {
  EventActivityControls,
  EventProgressStatus,
  TimelineFeedbackItem,
  TimelineUploadItem,
  eventStatusBadgeClass,
} from '../components/EventActivityControls';
import { apiRequest } from '../lib/api';

// Strictly technical diagrams only for /architecture
const TECHNICAL_DIAGRAMS = GALLERY_DIAGRAMS.filter((d) =>
  ['logical', 'masterdata', 'offline', 'isolation'].includes(d.id),
);

export function HomePage() {
  return (
    <>
      <section className="page-hero" style={{ textAlign: 'center', padding: '4.1rem 0 3.5rem' }}>
        <div className="container" style={{ maxWidth: 920 }}>
          <h1
            style={{
              fontSize: 'clamp(2.4rem, 5.5vw, 3.6rem)',
              letterSpacing: '0.015em',
              marginBottom: '0.65rem',
            }}
          >
            Project GARIMA
          </h1>
          <p
            style={{
              fontFamily: 'var(--g-font-heading)',
              fontWeight: 600,
              color: '#5eead4',
              fontSize: 'clamp(1.06rem, 2.1vw, 1.38rem)',
              marginBottom: '0.85rem',
            }}
          >
            Gamified Adolescent Role-play Intervention for Mental Health Awareness
          </p>
          <p
            className="lead"
            style={{
              maxWidth: 780,
              margin: '0 auto',
              color: '#e2ecf5',
              lineHeight: 1.62,
            }}
          >
            Development, Validation, and Pilot Testing of a Tech-Enabled Experiential Intervention for Mental Health Seeking &amp; Navigation among Adolescents.
          </p>
          <div className="flex flex-wrap gap-2 mt-3" style={{ justifyContent: 'center' }}>
            <Link to="/timeline" className="btn btn-primary">
              View Research Plan <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/architecture" className="btn btn-outline-light">
              Technology &amp; Research
            </Link>
            <Link to="/resources" className="btn btn-outline-light">
              Gallery &amp; References
            </Link>
          </div>
        </div>
      </section>

      {/* Project ID, Duration & Principal Investigator Details */}
      <section className="section section-white pi-meta-section" style={{ borderTop: 'none', borderBottom: 'none' }} aria-label="Proposal and Principal Investigator Details">
        <div className="container">
          <div className="pi-meta-grid">
            <div className="pi-meta-block">
              <span className="section-kicker mb-1">ICMR Proposal Identification</span>
              <dl className="pi-meta-dl">
                <div>
                  <dt>Proposal ID</dt>
                  <dd className="mono">{PROJECT_META.proposalId}</dd>
                </div>
                <div>
                  <dt>Proposed Project Duration</dt>
                  <dd>{PROJECT_META.durationMonths} Months (Three 12-Month Phases)</dd>
                </div>
                <div>
                  <dt>Submission Date &amp; Priority Area</dt>
                  <dd>{PROJECT_META.submissionDate} · {PROJECT_META.priorityArea}</dd>
                </div>
              </dl>
            </div>

            <div className="pi-meta-block">
              <span className="section-kicker mb-1">Principal Investigator</span>
              <dl className="pi-meta-dl">
                <div>
                  <dt>Name &amp; Designation</dt>
                  <dd>
                    <strong>Dr. Velprashanth Venkatesan</strong> — Assistant Professor (Child &amp; Adolescent Psychiatrist)
                  </dd>
                </div>
                <div>
                  <dt>Department &amp; Institution</dt>
                  <dd>Department of Psychiatry, Sri Manakula Vinayagar Medical College &amp; Hospital (SMVMCH)</dd>
                </div>
                <div>
                  <dt>Contact</dt>
                  <dd>
                    <a href="mailto:mr.velprashanth@gmail.com" style={{ color: 'var(--g-teal)', fontWeight: 600 }}>
                      mr.velprashanth@gmail.com
                    </a>{' '}
                    ·{' '}
                    <a href="tel:9789908553" style={{ color: 'var(--g-navy)', fontWeight: 600, textDecoration: 'none' }}>
                      9789908553
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* About GARIMA — Unboxed & Concise */}
      <section id="about-project" className="section section-white" style={{ paddingTop: '1.75rem', paddingBottom: '1.5rem', borderTop: 'none', borderBottom: 'none' }}>
        <div className="container">
          <h2 style={{ marginBottom: '0.75rem' }}>About GARIMA</h2>
          <p style={{ fontSize: '1.05rem', color: 'var(--g-text)', lineHeight: 1.72, maxWidth: 960, marginBottom: 0 }}>
            Project GARIMA is a multi-phase clinical research study addressing adolescent mental health stigma and delayed help-seeking in schools. Grounded in the Empathy–Attitude–Action model, trained teachers deliver four weekly 45-minute experiential role-play sessions in Tamil. A non-diagnostic, offline-capable digital platform supports session delivery, clinician-guided Red Flag triage (PHQ-9, GAD-7, Y-PSC), and referral linkage to DMHP Villupuram and JIPMER Puducherry.
          </p>
        </div>
      </section>

      {/* Aim — Unboxed, No Bullets & Concise */}
      <section id="project-objectives" className="section section-white" style={{ paddingTop: '1.5rem', paddingBottom: '2rem', borderTop: 'none', borderBottom: 'none' }}>
        <div className="container">
          <h2 style={{ marginBottom: '0.75rem' }}>Aim</h2>
          <p style={{ fontSize: '1.05rem', color: 'var(--g-text)', lineHeight: 1.72, maxWidth: 960, marginBottom: 0 }}>
            Project GARIMA progresses across three phases: in Phase I (Year 1), identifying school barriers via teacher FGDs and validating experiential modules through expert consensus (NGT, CVI); in Phase II (Year 2), co-designing the GARIMA app with screen-time safeguards, training teachers, and assessing usability (SUS); and in Phase III (Year 3), pilot-testing across 4 schools (<em>N</em> = 150) to evaluate stigma, help-seeking at 3 and 6 months, and Red Flag referrals.
          </p>
        </div>
      </section>

      {/* Project Dashboard */}
      <ProjectStatsDashboard />
    </>
  );
}

export function TimelinePage() {
  const [yearFilter, setYearFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | EventProgressStatus>('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string[]>([TIMELINE_ITEMS[0].id]);
  const [statuses, setStatuses] = useState<Record<string, EventProgressStatus>>({});
  const [feedback, setFeedback] = useState<TimelineFeedbackItem[]>([]);
  const [uploads, setUploads] = useState<TimelineUploadItem[]>([]);
  const [preview, setPreview] = useState<TimelineUploadItem | null>(null);

  async function loadTimelineRecords() {
    try {
      const data = await apiRequest<{
        statuses: Record<string, EventProgressStatus>;
        feedback: TimelineFeedbackItem[];
        uploads: TimelineUploadItem[];
      }>('/timeline/records', { token: null });
      setStatuses(data?.statuses || {});
      setFeedback(data?.feedback || []);
      setUploads(data?.uploads || []);
    } catch {
      // keep existing state cleanly
    }
  }

  useEffect(() => {
    loadTimelineRecords();
  }, []);

  const toggle = (id: string) => {
    setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const getStatus = (id: string): EventProgressStatus => statuses[id] || 'Pending';

  const filtered = useMemo(() => {
    return TIMELINE_ITEMS.filter((item) => {
      const matchYear = yearFilter === 'all' || item.year === yearFilter;
      const matchStatus = statusFilter === 'All' || getStatus(item.id) === statusFilter;
      const q = query.trim().toLowerCase();
      const matchText =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.objective.toLowerCase().includes(q) ||
        item.activities.some((a) => a.toLowerCase().includes(q)) ||
        item.deliverables.some((d) => d.toLowerCase().includes(q));
      return matchYear && matchStatus && matchText;
    });
  }, [yearFilter, statusFilter, query, statuses]);

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Events & Planned Activities' }]} />
      <section className="section">
        <div className="container">
          <h1 style={{ marginBottom: '1.5rem' }}>Events &amp; Planned Activities</h1>

          <div className="filter-bar">
            {([
              { id: 'all', label: 'All Years (Months 1–36)' },
              { id: 1, label: 'Year 1 · M1–12' },
              { id: 2, label: 'Year 2 · M13–24' },
              { id: 3, label: 'Year 3 · M25–36' },
            ] as const).map((tab) => (
              <button
                key={String(tab.id)}
                type="button"
                className={`filter-pill ${yearFilter === tab.id ? 'active' : ''}`}
                onClick={() => setYearFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}

            <div style={{ marginLeft: 'auto', minWidth: 220, flex: '1 1 220px', maxWidth: 300, position: 'relative' }}>
              <Search size={15} aria-hidden="true" style={{ position: 'absolute', left: 10, top: 12, color: '#64748b' }} />
              <input
                type="search"
                className="input"
                style={{ paddingLeft: 34 }}
                placeholder="Search planned activities…"
                aria-label="Search planned activities"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-bar" style={{ marginTop: '-0.75rem' }}>
            {(['All', 'Pending', 'Ongoing', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'All' ? 'All Statuses' : st}
              </button>
            ))}
          </div>

          <div className="flex" style={{ flexDirection: 'column', gap: '0.9rem' }}>
            {filtered.map((item) => {
              const isOpen = expanded.includes(item.id);
              const evStatus = getStatus(item.id);
              return (
                <article className="timeline-item" key={item.id}>
                  <button
                    type="button"
                    className="timeline-trigger"
                    aria-expanded={isOpen}
                    onClick={() => toggle(item.id)}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="badge badge-navy">
                          <Calendar size={12} aria-hidden="true" /> Year {item.year} · {item.monthRange}
                        </span>
                        <span className="badge badge-teal">{item.phaseLabel}</span>
                        <span className={eventStatusBadgeClass(evStatus)}>{evStatus}</span>
                      </div>
                      <h3 className="mb-0">{item.title}</h3>
                    </div>
                    {isOpen ? <ChevronUp size={20} aria-hidden="true" /> : <ChevronDown size={20} aria-hidden="true" />}
                  </button>

                  {isOpen && (
                    <div className="timeline-body">
                      <p className="text-sm mt-2"><strong>Goal:</strong> {item.objective}</p>
                      <div className="grid grid-3 mt-2">
                        <div>
                          <h4 className="text-sm mb-1">What We Will Do</h4>
                          <ul className="text-sm">
                            {item.activities.map((a) => <li key={a}>{a}</li>)}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm mb-1">Responsible Teams</h4>
                          <ul className="text-sm">
                            {item.responsibleTeams.map((t) => <li key={t}>{t}</li>)}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm mb-1">Expected Deliverables</h4>
                          <ul className="text-sm">
                            {item.deliverables.map((d) => <li key={d}>{d}</li>)}
                          </ul>
                        </div>
                      </div>

                      <EventActivityControls
                        eventId={item.id}
                        status={evStatus}
                        feedbackList={feedback.filter((f) => f.eventId === item.id)}
                        uploadsList={uploads.filter((u) => u.eventId === item.id)}
                        onReload={loadTimelineRecords}
                        onPreview={setPreview}
                      />
                    </div>
                  )}
                </article>
              );
            })}
            {filtered.length === 0 && (
              <div className="card">
                <p className="muted mb-0">No events match your current filters. Clear filters to view the full 36-month plan.</p>
              </div>
            )}
          </div>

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

export function TeamPage() {
  const visibleStaff = STAFF_PROFILES.filter(
    (inv) => inv.id !== 'keerthik-varman' && inv.id !== 'sri-bhavatharani',
  );

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Investigators & Research Team' }]} />
      <section className="section">
        <div className="container">
          <h1 style={{ marginBottom: '1.75rem' }}>Investigators &amp; Research Team</h1>

          <div className="grid grid-3">
            {visibleStaff.map((inv) => (
              <article className="card card-hover" key={inv.id}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="avatar" aria-hidden="true">{inv.initials}</div>
                  <div>
                    <h3 className="mb-0" style={{ fontSize: '1.02rem' }}>{inv.name}</h3>
                    <span className="text-xs muted">{inv.institutionShort}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  <span className="badge badge-navy">{inv.roleCategory}</span>
                </div>
                <p className="text-sm mb-1" style={{ fontWeight: 600 }}>{inv.designation}</p>
                <p className="text-xs muted mb-2">{inv.department}</p>
                {inv.id === 'velprashanth' && (
                  <p className="text-xs mb-2" style={{ color: 'var(--g-text)' }}>
                    <strong>Team (Under Guidance):</strong>{' '}
                    <Link
                      to="/team/sri-bhavatharani"
                      style={{ color: 'var(--g-teal)', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      Ms. Sri Bhavatharani H
                    </Link>{' '}
                    <span className="muted">(PRS-I)</span>
                  </p>
                )}
                {inv.id === 'rajasundari' && (
                  <p className="text-xs mb-2" style={{ color: 'var(--g-text)' }}>
                    <strong>Team (Under Guidance):</strong>{' '}
                    <Link
                      to="/team/keerthik-varman"
                      style={{ color: 'var(--g-teal)', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      Mr. Keerthik Varman S
                    </Link>{' '}
                    <span className="muted">(PTS-II)</span>
                  </p>
                )}
                <Link
                  to={`/team/${inv.id}`}
                  className="btn btn-outline btn-sm card-footer-action"
                >
                  View Full Profile &amp; Responsibilities
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function MedicalResearchPage() {
  const [catFilter, setCatFilter] = useState<string>('All');
  const cats = ['All', 'Clinical Screening (Red Flag Triage)', 'Primary Research Outcome', 'Phase I/II Validation & QA'];
  const items = INSTRUMENTS.filter((i) => catFilter === 'All' || i.category === catFilter);

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Medical Research' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Clinical &amp; Psychometric Foundation</span>
            <h1>Medical Research &amp; Standardized Instruments</h1>
            <p className="muted">
              Background rationale, completed preliminary evidence, Empathy-Attitude-Action pedagogy, and standardized measurement tools.
            </p>
          </div>

          <div className="grid grid-2 mb-4">
            <div className="card">
              <h3>National Context &amp; RKSK Gap</h3>
              <p className="text-sm">
                India is home to <strong>253 million adolescents</strong>. In the National Mental Health Survey (NMHS 2015–16, 4 surveyed states for adolescents), <strong>7.3% aged 13–17</strong> had mental disorders requiring referral and treatment.
              </p>
              <p className="text-sm mb-0">
                Existing RKSK school sessions often rely on didactic lectures due to limited participatory training — improving literacy without reducing affective stigma or driving formal help-seeking.
              </p>
            </div>
            <div className="card card-accent">
              <h3>Empathy-Attitude-Action Theory of Change</h3>
              <p className="text-sm">
                Rather than passive lectures, safe teacher-facilitated <strong>perspective-taking role-play</strong> builds empathy first, softens stigma, and connects adolescents directly to formal local services (AFHCs, DMHP Villupuram, and JIPMER).
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {PROJECT_META.keywords.map((kw) => (
                  <span className="badge badge-teal" key={kw}>{kw}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="card card-navy-accent mb-4">
            <div className="flex justify-between flex-wrap gap-2 items-center mb-2">
              <h2 className="mb-0">Completed Foundation: Prior Published Pilot Study</h2>
              <span className="badge badge-ok">{PRIOR_PILOT_STUDY.status}</span>
            </div>
            <p className="text-sm" style={{ fontWeight: 600 }}>{PRIOR_PILOT_STUDY.title}</p>
            <p className="text-xs muted">{PRIOR_PILOT_STUDY.citation}</p>
            <div className="grid grid-2 mt-2">
              <div>
                <h4 className="mb-1">Study Design &amp; Setting</h4>
                <p className="text-sm mb-1">{PRIOR_PILOT_STUDY.setting} · <strong>{PRIOR_PILOT_STUDY.sample}</strong>.</p>
                <ul className="text-sm">
                  {PRIOR_PILOT_STUDY.arms.map((a) => <li key={a}>{a}</li>)}
                </ul>
                <p className="text-xs muted mb-0"><strong>Funding:</strong> {PRIOR_PILOT_STUDY.funding}</p>
              </div>
              <div className="flex" style={{ flexDirection: 'column', gap: '0.6rem' }}>
                {PRIOR_PILOT_STUDY.findings.map((f) => (
                  <div key={f.label} style={{ background: 'var(--g-bg)', border: '1px solid var(--g-border)', borderRadius: 8, padding: '0.65rem 0.85rem' }}>
                    <div className="flex justify-between gap-2 flex-wrap">
                      <strong className="text-sm">{f.label}</strong>
                      <span className="badge badge-navy">{f.stat}</span>
                    </div>
                    <p className="text-xs muted mb-0 mt-1">{f.meaning}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-3 mb-4">
            {[
              { t: 'Clinical Screening', b: 'badge-navy', d: 'PHQ-9, GAD-7, and Y-PSC identify acute distress at baseline for active referral — not diagnostic labels.' },
              { t: 'Research Measurement', b: 'badge-teal', d: 'RIBS, MAKS, CAMI, and GHSQ track longitudinal cohort shifts at baseline, 3 months, and 6 months.' },
              { t: 'Clinical Diagnosis', b: 'badge-slate', d: 'Performed ONLY by qualified clinicians outside automated software algorithms.' },
            ].map((c) => (
              <div className="card" key={c.t}>
                <span className={`badge ${c.b} mb-2`}>{c.t}</span>
                <p className="text-sm mb-0">{c.d}</p>
              </div>
            ))}
          </div>

          <h2>Standardized Instruments &amp; Validation Scales</h2>
          <div className="filter-bar mt-2">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                className={`filter-pill ${catFilter === c ? 'active' : ''}`}
                onClick={() => setCatFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid grid-2">
            {items.map((inst) => (
              <article className="card" key={inst.code}>
                <div className="flex justify-between items-center flex-wrap gap-2 mb-1">
                  <h3 className="mb-0">{inst.code} — {inst.fullName}</h3>
                  <span className="badge badge-navy">{inst.items}</span>
                </div>
                <span className={`badge ${inst.category.startsWith('Clinical') ? 'badge-navy' : inst.category.startsWith('Primary') ? 'badge-teal' : 'badge-slate'} mb-2`}>
                  {inst.category}
                </span>
                <p className="text-sm mb-1"><strong>Purpose:</strong> {inst.purpose}</p>
                <p className="text-sm mb-1"><strong>Role in GARIMA:</strong> {inst.roleInGarima}</p>
                <p className="text-xs muted mb-1"><strong>Timepoint:</strong> {inst.timepoint}</p>
                <p className="text-xs mb-0" style={{ color: 'var(--g-teal)', fontWeight: 600 }}>{inst.importantNote}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function ArchitecturePage() {
  const [activeDiagram, setActiveDiagram] = useState('logical');

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Technology & Architecture' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Technical Specification · v1.0 Baseline</span>
            <h1>Technology &amp; Platform Architecture</h1>
            <p className="muted">
              Engineering blueprint only: stack choices, logical service boundaries, transactional outbox events, tenant-isolated projections, offline cryptography, and OpenAPI contract. For user-role workflows, see <Link to="/platform" style={{ color: 'var(--g-teal)', fontWeight: 600 }}>Platform Workflow</Link>.
            </p>
          </div>

          <div className="filter-bar">
            {TECHNICAL_DIAGRAMS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`filter-pill ${activeDiagram === d.id ? 'active' : ''}`}
                onClick={() => setActiveDiagram(d.id)}
              >
                {d.title}
              </button>
            ))}
          </div>

          <div className="card mb-4">
            <DiagramSvg id={activeDiagram} />
            <p className="text-sm muted mt-2 mb-0">
              {TECHNICAL_DIAGRAMS.find((g) => g.id === activeDiagram)?.subtitle} — {TECHNICAL_DIAGRAMS.find((g) => g.id === activeDiagram)?.caption}
            </p>
          </div>

          <h2>Baseline Technology Stack</h2>
          <div className="table-wrap mb-4">
            <table className="data-table">
              <thead><tr><th>Layer</th><th>Architecture Choice</th></tr></thead>
              <tbody>
                {TECH_STACK_BASELINE.map((r) => (
                  <tr key={r.layer}><td><strong>{r.layer}</strong></td><td>{r.choice}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-2 mb-4">
            <div>
              <h2>Logical Domain Services (13)</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Service</th><th>Ownership</th><th>Scaling</th></tr></thead>
                  <tbody>
                    {DOMAIN_SERVICES.map((s) => (
                      <tr key={s.name}>
                        <td><strong>{s.name}</strong></td>
                        <td className="text-xs">{s.owns}</td>
                        <td className="text-xs muted">{s.scaling}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h2>Core Transactional Outbox Events</h2>
              <div className="table-wrap mb-3">
                <table className="data-table">
                  <thead><tr><th>Event</th><th>Producer</th><th>Consumers</th></tr></thead>
                  <tbody>
                    {CORE_EVENTS.map((e) => (
                      <tr key={e.event}>
                        <td><code className="mono">{e.event}</code></td>
                        <td className="text-xs">{e.producer}</td>
                        <td className="text-xs muted">{e.consumers}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="card card-accent" style={{ height: 'auto' }}>
                <div className="flex items-center gap-2 mb-1">
                  <Lock size={17} color="#0f766e" aria-hidden="true" />
                  <h3 className="mb-0">Live OpenAPI 3.1 Specification</h3>
                </div>
                <p className="text-sm muted mb-2">Machine-readable REST/JSON contract served directly by the NestJS backend.</p>
                <div className="flex gap-2 flex-wrap">
                  <a href="/api/docs" className="btn btn-navy btn-sm" target="_blank" rel="noreferrer">Open /api/docs</a>
                  <a href="/api/openapi.json" className="btn btn-outline btn-sm" target="_blank" rel="noreferrer">openapi.json</a>
                </div>
              </div>
            </div>
          </div>

          <h2>Tenant-Specific Read Projections</h2>
          <div className="table-wrap mb-4">
            <table className="data-table">
              <thead><tr><th>Projection</th><th>Contains</th><th>Strictly Excludes</th></tr></thead>
              <tbody>
                {PROJECTION_MATRIX.map((p) => (
                  <tr key={p.projection}>
                    <td><strong>{p.projection}</strong></td>
                    <td className="text-sm">{p.contains}</td>
                    <td className="text-sm" style={{ color: '#6b2424' }}>{p.excludes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ height: 'auto' }}>
            <h3>Appendix C — Technical Decisions Requiring Confirmation</h3>
            <ol className="text-sm">
              {APPENDIX_C_DECISIONS.map((d) => <li key={d}>{d}</li>)}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
