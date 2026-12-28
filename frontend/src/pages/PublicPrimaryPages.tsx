import React, { useMemo, useState } from 'react';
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
  Cpu,
  BookOpen,
  Building2,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import {
  INSTRUMENTS,
  INVESTIGATORS,
  Investigator,
  KEY_CONTEXT_STATS,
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

// Strictly technical diagrams only for /architecture
const TECHNICAL_DIAGRAMS = GALLERY_DIAGRAMS.filter((d) =>
  ['logical', 'masterdata', 'offline', 'isolation'].includes(d.id),
);

export function HomePage() {
  const exploreCards = [
    {
      to: '/timeline',
      icon: Calendar,
      title: 'Events & Planned Activities',
      desc: 'Month-by-month breakdown of what Project GARIMA is going to do across Years 1, 2, and 3.',
      cta: 'View Upcoming Plan →',
    },
    {
      to: '/architecture',
      icon: Cpu,
      title: 'Technology & Research Hub',
      desc: 'One tabbed hub covering platform architecture, medical research, modules, methodology, institutions, and ethics.',
      cta: 'Open Hub →',
    },
    {
      to: '/team',
      icon: Users,
      title: 'Investigators & Team',
      desc: 'Principal Investigator, Co-Investigators, and clinical research team across SMVMCH, MIT, JIPMER, and DMHP.',
      cta: 'Meet the Team →',
    },
    {
      to: '/platform',
      icon: ShieldCheck,
      title: 'Platform Workflow',
      desc: 'How sign-in, MFA, offline encrypted assessments, masked teacher alerts, and clinical referrals work.',
      cta: 'See Workflow →',
    },
    {
      to: '/resources',
      icon: FileText,
      title: 'Gallery & Resources',
      desc: 'Real school visit & event photo gallery, proposal PDF/DOCX downloads, and AMA references.',
      cta: 'Open Gallery →',
    },
    {
      to: '/contact',
      icon: Building2,
      title: 'Contact',
      desc: 'Submit a research inquiry or reach the central coordinating hub at SMVMCH and MIT.',
      cta: 'Contact Team →',
    },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="flex flex-wrap gap-2 items-center mb-2">
            <span className="badge badge-dark">ICMR Proposal: {PROJECT_META.proposalId}</span>
            <span className="badge badge-dark">36-Month Proposed Study</span>
          </div>
          <h1>Project GARIMA</h1>
          <p className="lead" style={{ fontWeight: 600, color: '#ffffff', marginBottom: '0.75rem', fontSize: '1.16rem' }}>
            Gamified Adolescent Role-play Intervention for Mental Health Awareness
          </p>
          <p className="lead">
            A three-year development research study across Puducherry, Villupuram, and Cuddalore combining structured, teacher-led experiential sessions with a secure digital platform.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <Link to="/timeline" className="btn btn-primary">
              View Research Plan <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/architecture" className="btn btn-outline-light">
              Technology &amp; Research
            </Link>
            <Link to="/resources" className="btn btn-outline-light">
              Gallery &amp; Documents
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-header" style={{ maxWidth: 840 }}>
            <span className="section-kicker">Project Overview</span>
            <h2>About Project GARIMA</h2>
            <p style={{ fontSize: '1.03rem', color: 'var(--g-text)' }}>
              Project GARIMA trains school teachers to deliver <strong>four structured, experiential sessions</strong> (45 minutes each) on adolescent mental health. A lightweight, offline-capable application guides session delivery, safeguards student privacy, and links students requiring clinical support to qualified specialists at DMHP Villupuram and JIPMER.
            </p>
          </div>

          <div className="grid grid-2 gap-4 mb-4">
            <div className="card card-accent">
              <h3>Background &amp; Need</h3>
              <ul className="text-sm mb-0">
                <li>India has <strong>253 million adolescents</strong>.</li>
                <li>The National Mental Health Survey (4 surveyed states) reports <strong>7.3% prevalence (ages 13–17)</strong> needing referral and care.</li>
                <li>Conventional lecture-based awareness builds knowledge but rarely reduces stigma.</li>
                <li>Stigma and low awareness continue to delay formal help-seeking among students.</li>
              </ul>
            </div>
            <div className="card card-navy-accent">
              <h3>Intervention Approach</h3>
              <ul className="text-sm mb-0">
                <li>Uses <strong>guided role-play and perspective-taking</strong> grounded in Empathy-Attitude-Action principles.</li>
                <li>Scheduled within existing <strong>Value Education or PT periods</strong> with no academic disruption.</li>
                <li>Operates <strong>offline</strong> on standard school tablets, desktops, and phones.</li>
                <li>Builds on a published 2026 pilot study (<em>N</em> = 136, <em>Asian Journal of Psychiatry</em>) showing improved stigma outcomes over lectures.</li>
              </ul>
            </div>
          </div>

          <div className="grid grid-3 mb-4">
            <div className="card">
              <span className="badge badge-navy mb-2">Year 1 · Phase I</span>
              <h3>Preparation &amp; Validation</h3>
              <p className="text-sm muted mb-0">
                Obtain ethics approvals, consult educators, and validate module content with clinical experts for cultural relevance and safety.
              </p>
            </div>
            <div className="card">
              <span className="badge badge-teal mb-2">Year 2 · Phase II</span>
              <h3>Development &amp; Training</h3>
              <p className="text-sm muted mb-0">
                Develop the application with built-in safeguards, conduct usability testing (20 students, 10 teachers), and train pilot school facilitators.
              </p>
            </div>
            <div className="card">
              <span className="badge badge-slate mb-2">Year 3 · Phase III</span>
              <h3>Pilot Study &amp; Evaluation</h3>
              <p className="text-sm muted mb-0">
                Deliver four weekly sessions to 150 students across 4 schools, coordinate clinical referrals, and assess outcomes at 3 and 6 months.
              </p>
            </div>
          </div>

          <div className="grid grid-3">
            {KEY_CONTEXT_STATS.map((s) => (
              <div className="card card-accent" key={s.label}>
                <div className="flex justify-between items-center mb-1">
                  <span className="stat-value">{s.value}</span>
                  <span className={`badge ${s.status === 'Published Context' ? 'badge-navy' : 'badge-teal'}`}>{s.status}</span>
                </div>
                <div className="stat-label">{s.label}</div>
                <p className="stat-note mb-0">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Explore Project GARIMA</span>
            <h2>Guide to Proposal Sections</h2>
            <p className="muted">
              Every aspect of the research, governance, and technology plan is organized below for straightforward institutional review.
            </p>
          </div>

          <div className="grid grid-3">
            {exploreCards.map((c) => {
              const Icon = c.icon;
              return (
                <Link key={c.to} to={c.to} className="card card-hover" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Icon size={22} color="#0f766e" aria-hidden="true" style={{ marginBottom: '0.65rem' }} />
                  <h3>{c.title}</h3>
                  <p className="text-sm muted">{c.desc}</p>
                  <span className="text-xs card-footer-action" style={{ color: 'var(--g-teal)', fontWeight: 700 }}>
                    {c.cta}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container grid grid-2 gap-4 items-center">
          <div>
            <span className="section-kicker">Expected Outcomes (Proposed)</span>
            <h2>Anticipated Deliverables</h2>
            <ul className="text-sm">
              <li>A validated, usability-tested digital health prototype for school delivery.</li>
              <li>Pilot evidence on teacher-facilitated experiential sessions for stigma reduction and help-seeking.</li>
              <li>A documented referral pathway linking schools with DMHP Villupuram and JIPMER.</li>
              <li>Standardized guides and protocol publications supporting future RKSK integration.</li>
            </ul>
          </div>
          <div className="card card-navy-accent">
            <FileText size={22} color="#0b2545" aria-hidden="true" style={{ marginBottom: '0.65rem' }} />
            <h3>Proposal Documents &amp; Gallery</h3>
            <p className="text-sm muted">
              Access the submitted ICMR proposal PDF and technical baseline DOCX, or add photographs from school visits and project events.
            </p>
            <div className="flex flex-wrap gap-2 card-footer-action" style={{ paddingTop: '0.5rem' }}>
              <Link to="/resources" className="btn btn-primary btn-sm">Open Gallery &amp; Documents</Link>
              <Link to="/contact" className="btn btn-outline btn-sm">Contact Coordinating Hub</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function TimelinePage() {
  const [yearFilter, setYearFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string[]>([TIMELINE_ITEMS[0].id]);

  const toggle = (id: string) => {
    setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filtered = useMemo(() => {
    return TIMELINE_ITEMS.filter((item) => {
      const matchYear = yearFilter === 'all' || item.year === yearFilter;
      const q = query.trim().toLowerCase();
      const matchText =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.objective.toLowerCase().includes(q) ||
        item.activities.some((a) => a.toLowerCase().includes(q)) ||
        item.deliverables.some((d) => d.toLowerCase().includes(q));
      return matchYear && matchText;
    });
  }, [yearFilter, query]);

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Events & Planned Activities' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">36-Month Implementation Plan</span>
            <h1>Events &amp; Planned Activities</h1>
            <p className="muted">
              Scheduled project milestones across Months 1–36 as outlined in the ICMR proposal. All entries represent <strong>proposed upcoming activities</strong> pending grant and ethics approvals.
            </p>
          </div>

          <div className="filter-bar">
            {([
              { id: 'all', label: 'All Planned Phases (Months 1–36)' },
              { id: 1, label: 'Year 1 · Months 1–12' },
              { id: 2, label: 'Year 2 · Months 13–24' },
              { id: 3, label: 'Year 3 · Months 25–36' },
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
            <div style={{ marginLeft: 'auto', minWidth: 230, flex: '1 1 230px', maxWidth: 320, position: 'relative' }}>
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

          <div className="flex" style={{ flexDirection: 'column', gap: '0.9rem' }}>
            {filtered.map((item) => {
              const isOpen = expanded.includes(item.id);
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
                        <span className="badge badge-slate">Planned</span>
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
                    </div>
                  )}
                </article>
              );
            })}
            {filtered.length === 0 && (
              <div className="card">
                <p className="muted mb-0">No planned activities match your search. Clear filters to view the full 36-month plan.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function TeamPage() {
  const [filter, setFilter] = useState<string>('All');
  const [selected, setSelected] = useState<Investigator | null>(null);

  const domains = ['All', 'Clinical Research', 'Technical Development', 'Referral Coordination', 'Field Implementation'];
  const visible = INVESTIGATORS.filter((inv) => filter === 'All' || inv.domainCategory === filter);

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Investigators & Team' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Multidisciplinary Consortium</span>
            <h1>Investigators &amp; Research Team</h1>
            <p className="muted">
              Verified directly from ICMR Proposal <span className="mono">{PROJECT_META.proposalId}</span>. Initials-based placeholders are used intentionally — no fabricated photographs or private dates of birth are displayed.
            </p>
          </div>

          <div className="filter-bar">
            {domains.map((d) => (
              <button
                key={d}
                type="button"
                className={`filter-pill ${filter === d ? 'active' : ''}`}
                onClick={() => setFilter(d)}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="grid grid-3">
            {visible.map((inv) => (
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
                  <span className="badge badge-teal">{inv.domainCategory}</span>
                </div>
                <p className="text-sm mb-1" style={{ fontWeight: 600 }}>{inv.designation}</p>
                <p className="text-xs muted">{inv.department}</p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm card-footer-action"
                  onClick={() => setSelected(inv)}
                >
                  View Full Profile &amp; Responsibilities
                </button>
              </article>
            ))}
          </div>

          <div className="grid grid-4 mt-4">
            {[
              { t: 'Clinical Research', d: 'Protocol oversight, NGT validation, Red Flag safety governance, and primary Data Custodianship (SMVMCH).' },
              { t: 'Technical Development', d: 'Software architecture, offline PWA engineering, Session Locks, and siloed non-PHI telemetry (MIT).' },
              { t: 'Field Implementation', d: 'Qualitative FGDs, experiential pedagogy alignment, Train-the-Trainer support, and cohort tracking (SMVMCH clinical team).' },
              { t: 'Referral Coordination', d: 'Active tertiary (JIPMER) and district public health (DMHP Villupuram) nodes tracking real-world care footfalls.' },
            ].map((lane) => (
              <div className="card" key={lane.t}>
                <Users size={18} color="#0f766e" aria-hidden="true" />
                <h3 className="mt-1">{lane.t}</h3>
                <p className="text-xs muted mb-0">{lane.d}</p>
              </div>
            ))}
          </div>

          {selected && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="inv-modal-title" onClick={() => setSelected(null)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3">
                    <div className="avatar" aria-hidden="true">{selected.initials}</div>
                    <div>
                      <h2 id="inv-modal-title" className="mb-0" style={{ fontSize: '1.3rem' }}>{selected.name}</h2>
                      <p className="text-sm muted mb-0">{selected.designation} · {selected.institution}</p>
                    </div>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(null)} aria-label="Close profile">
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  <span className="badge badge-navy">{selected.roleCategory}</span>
                  <span className="badge badge-teal">{selected.domainCategory}</span>
                </div>
                <p className="text-sm"><strong>Department:</strong> {selected.department}</p>
                <p className="text-sm"><strong>Email (from ICMR proposal):</strong> <a href={`mailto:${selected.email}`} style={{ color: 'var(--g-teal)' }}>{selected.email}</a></p>
                <h4 className="mt-3 mb-1">Key Expertise</h4>
                <ul className="text-sm">
                  {selected.expertise.map((e) => <li key={e}>{e}</li>)}
                </ul>
                <h4 className="mt-3 mb-1">Project Responsibilities</h4>
                <ul className="text-sm">
                  {selected.responsibilities.map((r) => <li key={r}>{r}</li>)}
                </ul>
                {selected.note && <div className="callout mt-3 text-xs">{selected.note}</div>}
              </div>
            </div>
          )}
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
