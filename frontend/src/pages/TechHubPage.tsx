import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Stethoscope,
  BookOpen,
  ClipboardCheck,
  Building2,
  ShieldCheck,
  Lock,
  X,
} from 'lucide-react';
import {
  FOUR_SCHOOL_SAMPLING_MATRIX,
  INSTITUTIONS,
  INSTRUMENTS,
  INTERVENTION_MODULES,
  InstitutionInfo,
  PRIOR_PILOT_STUDY,
} from '../data/garimaData';
import {
  APPENDIX_C_DECISIONS,
  CORE_EVENTS,
  DOMAIN_SERVICES,
  PROJECTION_MATRIX,
  TECH_STACK_BASELINE,
} from '../data/architectureData';
import { Breadcrumbs } from '../components/SiteLayout';
import { DiagramSvg } from '../components/ArchitectureDiagrams';
import { Link } from '../components/Router';

export type TechHubTab =
  | 'tech'
  | 'research'
  | 'modules'
  | 'methodology'
  | 'institutions'
  | 'ethics';

const TABS: Array<{ id: TechHubTab; label: string; icon: React.ComponentType<any> }> = [
  { id: 'tech', label: 'Architecture', icon: Cpu },
  { id: 'research', label: 'Research', icon: Stethoscope },
  { id: 'modules', label: 'Modules', icon: BookOpen },
  { id: 'methodology', label: 'Methodology', icon: ClipboardCheck },
  { id: 'institutions', label: 'Institutions', icon: Building2 },
  { id: 'ethics', label: 'Ethics & Safety', icon: ShieldCheck },
];

export function TechHubPage({ initialTab = 'tech' }: { initialTab?: TechHubTab }) {
  const [activeTab, setActiveTab] = useState<TechHubTab>(initialTab);
  const [instCatFilter, setInstCatFilter] = useState('All');
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionInfo | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const instrumentCats = [
    'All',
    'Clinical Screening (Red Flag Triage)',
    'Primary Research Outcome',
    'Phase I/II Validation & QA',
  ];
  const visibleInstruments = INSTRUMENTS.filter(
    (i) => instCatFilter === 'All' || i.category === instCatFilter,
  );

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Technology & Research' }]} />
      <section className="section section-white" style={{ paddingTop: '2.25rem', paddingBottom: '3.25rem' }}>
        <div className="container" style={{ maxWidth: 980 }}>
          <h1 style={{ marginBottom: '1.25rem' }}>Technology &amp; Research</h1>

          <div className="filter-bar" role="tablist" aria-label="Technology and protocol sections" style={{ marginBottom: '2rem' }}>
            {TABS.map((t) => {
              const Icon = t.icon;
              const isSelected = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`filter-pill ${isSelected ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  onClick={() => setActiveTab(t.id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: ARCHITECTURE */}
          {activeTab === 'tech' && (
            <div role="tabpanel">
              <p style={{ fontSize: '1.02rem', color: 'var(--g-text)', lineHeight: 1.7, maxWidth: 820, marginBottom: '1.75rem' }}>
                GARIMA is an offline-capable, non-diagnostic web platform for schools and clinics. It keeps teacher views masked, protects student responses with study codes, and routes screening alerts solely to authorized clinicians.
              </p>

              <div className="grid grid-2 mb-4" style={{ gap: '1.25rem' }}>
                <div>
                  <h3 style={{ marginBottom: '0.3rem', fontSize: '1.02rem' }}>Offline Classroom Use</h3>
                  <p className="text-sm muted mb-0">Works during outages on school tablets and syncs safely once online.</p>
                </div>
                <div>
                  <h3 style={{ marginBottom: '0.3rem', fontSize: '1.02rem' }}>Role-Based Privacy</h3>
                  <p className="text-sm muted mb-0">Teachers see attendance and masked alerts — never clinical scores or answers.</p>
                </div>
                <div>
                  <h3 style={{ marginBottom: '0.3rem', fontSize: '1.02rem' }}>De-Identified Storage</h3>
                  <p className="text-sm muted mb-0">Random UIDs stay separate from identities; local cache clears after sync.</p>
                </div>
                <div>
                  <h3 style={{ marginBottom: '0.3rem', fontSize: '1.02rem' }}>Clinician Oversight</h3>
                  <p className="text-sm muted mb-0">Approved rules flag potential risk; clinicians at DMHP and JIPMER decide all actions.</p>
                </div>
              </div>

              <div className="table-wrap mb-4">
                <table className="data-table">
                  <thead>
                    <tr><th>Layer</th><th>Role</th></tr>
                  </thead>
                  <tbody>
                    <tr><td><strong>Portals</strong></td><td>Dedicated views for students, teachers, clinicians, and coordinators.</td></tr>
                    <tr><td><strong>Access Control</strong></td><td>Role and school permissions verified on every API request.</td></tr>
                    <tr><td><strong>Database</strong></td><td>Canonical records with personal identity separated from research data.</td></tr>
                    <tr><td><strong>Offline Sync</strong></td><td>Encrypted local storage prevents duplicates and wipes post-confirmation.</td></tr>
                    <tr><td><strong>Audit Log</strong></td><td>Tracks access, referrals, and de-identified exports.</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <Link to="/platform" className="btn btn-primary btn-sm">Platform Workflow →</Link>
                <a href="/api/docs" className="btn btn-outline btn-sm" target="_blank" rel="noreferrer">
                  <Lock size={14} aria-hidden="true" /> API Docs
                </a>
              </div>

              <details className="timeline-item" style={{ borderLeftColor: 'var(--g-navy)' }}>
                <summary className="timeline-trigger" style={{ fontWeight: 600, listStyle: 'none' }}>
                  <span>Technical Reference (Diagram &amp; Architecture Specs)</span>
                  <span className="badge badge-slate">Expand</span>
                </summary>
                <div className="timeline-body">
                  <div className="mt-3 mb-3">
                    <DiagramSvg id="logical" />
                  </div>
                  <div className="grid grid-2 mb-3">
                    <div>
                      <h4 className="mb-1">Logical Domain Services (13)</h4>
                      <ul className="text-xs">
                        {DOMAIN_SERVICES.map((s) => (
                          <li key={s.name}><strong>{s.name}:</strong> {s.owns}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="mb-1">Core System Events</h4>
                      <ul className="text-xs">
                        {CORE_EVENTS.map((e) => (
                          <li key={e.event}><code className="mono">{e.event}</code> — {e.consumers}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <h4 className="mb-1">Baseline Stack</h4>
                  <div className="table-wrap mb-3">
                    <table className="data-table">
                      <thead><tr><th>Layer</th><th>Architecture Choice</th></tr></thead>
                      <tbody>
                        {TECH_STACK_BASELINE.map((r) => (
                          <tr key={r.layer}><td><strong>{r.layer}</strong></td><td className="text-xs">{r.choice}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <h4 className="mb-1">Role-Specific Data Views</h4>
                  <div className="table-wrap mb-3">
                    <table className="data-table">
                      <thead><tr><th>View</th><th>Includes</th><th>Strictly Excludes</th></tr></thead>
                      <tbody>
                        {PROJECTION_MATRIX.map((p) => (
                          <tr key={p.projection}>
                            <td><strong>{p.projection}</strong></td>
                            <td className="text-xs">{p.contains}</td>
                            <td className="text-xs">{p.excludes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <h4 className="mb-1">Appendix C Decisions</h4>
                  <ol className="text-xs mb-0">
                    {APPENDIX_C_DECISIONS.map((d) => <li key={d}>{d}</li>)}
                  </ol>
                </div>
              </details>
            </div>
          )}

          {/* TAB 2: RESEARCH */}
          {activeTab === 'research' && (
            <div role="tabpanel">
              <p style={{ fontSize: '1.02rem', color: 'var(--g-text)', lineHeight: 1.7, maxWidth: 820, marginBottom: '1.75rem' }}>
                In India (253M adolescents), NMHS 2015–16 found <strong>7.3% aged 13–17</strong> need mental health referral. Using the Empathy–Attitude–Action model, GARIMA replaces passive lectures with role-play linked to AFHCs, DMHP Villupuram, and JIPMER.
              </p>

              <div className="mb-4" style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--g-border)' }}>
                <div className="flex items-center flex-wrap gap-2 mb-1">
                  <h2 className="mb-0" style={{ fontSize: '1.2rem' }}>Prior Published Pilot Study</h2>
                  <span className="badge badge-ok">{PRIOR_PILOT_STUDY.status}</span>
                </div>
                <p className="text-sm muted mb-2">
                  <em>Asian Journal of Psychiatry</em> (2026) · Two rural Cuddalore schools · <strong>{PRIOR_PILOT_STUDY.sample}</strong> (self-funded).
                </p>
                <p className="text-sm mb-0" style={{ lineHeight: 1.65 }}>
                  Experiential role-play reduced stigma perception (<strong>Z = −2.970, p = 0.003</strong>) and fear of seeking help (<strong>Z = −2.034, p = 0.042</strong>) among girls, while the didactic lecture control showed no significant shift.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mb-3 text-sm" style={{ alignItems: 'center' }}>
                <span className="badge badge-navy">Screening: PHQ-9 · GAD-7 · Y-PSC</span>
                <span className="badge badge-teal">Outcomes: RIBS · MAKS · CAMI · GHSQ</span>
                <span className="badge badge-slate">Diagnosis: Clinicians only</span>
              </div>

              <div className="filter-bar mt-2 mb-3">
                {instrumentCats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`filter-pill ${instCatFilter === c ? 'active' : ''}`}
                    onClick={() => setInstCatFilter(c)}
                  >
                    {c === 'All' ? 'All Scales' : c.replace(' (Red Flag Triage)', '')}
                  </button>
                ))}
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Scale</th>
                      <th>Category</th>
                      <th>Purpose</th>
                      <th>Timing</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleInstruments.map((inst) => (
                      <tr key={inst.code}>
                        <td>
                          <strong>{inst.code}</strong>
                          <div className="text-xs muted">{inst.fullName}</div>
                        </td>
                        <td>
                          <span className={`badge ${inst.category.startsWith('Clinical') ? 'badge-navy' : inst.category.startsWith('Primary') ? 'badge-teal' : 'badge-slate'}`}>
                            {inst.category.startsWith('Clinical') ? 'Screening' : inst.category.startsWith('Primary') ? 'Outcome' : 'Validation'}
                          </span>
                        </td>
                        <td className="text-sm">{inst.purpose}</td>
                        <td className="text-xs muted">{inst.timepoint}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: MODULES */}
          {activeTab === 'modules' && (
            <div role="tabpanel">
              <p className="text-sm muted mb-4" style={{ maxWidth: 760 }}>
                Four weekly 45-minute Tamil sessions led by trained teachers during Value Education or PT periods. Role-play scripts remain withheld pending Phase I NGT validation (I-CVI ≥ 0.78).
              </p>

              <div className="grid grid-2" style={{ gap: '1.25rem' }}>
                {INTERVENTION_MODULES.map((m) => (
                  <article className="card card-accent" key={m.slug} style={{ padding: '1.25rem 1.35rem' }}>
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                      <span className="badge badge-navy">Week {m.order}</span>
                      <span className="text-xs muted">45 min</span>
                    </div>
                    <h2 className="mb-1" style={{ fontSize: '1.18rem' }}>{m.title}</h2>
                    <p className="text-sm muted mb-2">{m.tagline}</p>
                    <p className="text-sm mb-0" style={{ lineHeight: 1.6 }}>
                      <strong>Outcome:</strong> {m.learningOutcome}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: METHODOLOGY */}
          {activeTab === 'methodology' && (
            <div role="tabpanel">
              <div className="grid grid-3 mb-4" style={{ gap: '1.25rem' }}>
                <div className="card card-accent" style={{ padding: '1.25rem' }}>
                  <span className="badge badge-teal mb-2">Year 1 · Phase I</span>
                  <h3 className="mb-1">Validate</h3>
                  <p className="text-sm muted mb-0">Teacher FGDs (16–20), expert NGT panel (8–10), and CVI ≥ 0.78 content approval.</p>
                </div>
                <div className="card card-navy-accent" style={{ padding: '1.25rem' }}>
                  <span className="badge badge-navy mb-2">Year 2 · Phase II</span>
                  <h3 className="mb-1">Build &amp; Train</h3>
                  <p className="text-sm muted mb-0">Offline app, usability test (20 students, 10 teachers; SUS &gt; 68), and teacher workshops.</p>
                </div>
                <div className="card card-accent" style={{ padding: '1.25rem' }}>
                  <span className="badge badge-teal mb-2">Year 3 · Phase III</span>
                  <h3 className="mb-1">Pilot &amp; Follow-Up</h3>
                  <p className="text-sm muted mb-0">4 weekly sessions (N = 150, 4 schools) with referrals and 3- &amp; 6-month follow-ups.</p>
                </div>
              </div>

              <div className="mb-4">
                <h2 className="mb-2" style={{ fontSize: '1.2rem' }}>Sample Size Estimation</h2>
                <div className="grid grid-3" style={{ gap: '1rem' }}>
                  <div style={{ background: 'var(--g-bg)', padding: '0.9rem 1rem', borderRadius: 8, border: '1px solid var(--g-border)' }}>
                    <div className="stat-value">80</div>
                    <div className="stat-label">Base Sample</div>
                    <p className="text-xs muted mb-0">f = 0.25, α = 0.05, 80% power.</p>
                  </div>
                  <div style={{ background: 'var(--g-bg)', padding: '0.9rem 1rem', borderRadius: 8, border: '1px solid var(--g-border)' }}>
                    <div className="stat-value">116</div>
                    <div className="stat-label">Design Effect (1.45)</div>
                    <p className="text-xs muted mb-0">ICC = 0.05, cluster ~30.</p>
                  </div>
                  <div style={{ background: 'var(--g-teal-light)', padding: '0.9rem 1rem', borderRadius: 8, border: '1px solid var(--g-teal-border)' }}>
                    <div className="stat-value">150</div>
                    <div className="stat-label">Target (+25% Attrition)</div>
                    <p className="text-xs muted mb-0">~35–40 students per school.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-2" style={{ gap: '1.25rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.3rem' }}>Quality Assurance</h3>
                  <p className="text-sm muted mb-0">48-hour double-coded transcripts, blinded NGT polling, mandatory field locks, and ITT with Multiple Imputation.</p>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.3rem' }}>Data Governance</h3>
                  <p className="text-sm muted mb-0">PI custodian at SMVMCH; encrypted offline UID key; anonymized data retained 5 years post-publication.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INSTITUTIONS */}
          {activeTab === 'institutions' && (
            <div role="tabpanel">
              <div className="grid grid-2 mb-4" style={{ gap: '1.25rem' }}>
                {INSTITUTIONS.map((inst) => (
                  <article className="card card-accent card-hover" key={inst.id} style={{ padding: '1.25rem 1.35rem' }}>
                    <span className="badge badge-navy mb-2">{inst.location}</span>
                    <h2 className="mb-1" style={{ fontSize: '1.2rem' }}>{inst.shortName}</h2>
                    <p className="text-sm muted mb-2">{inst.roleTitle}</p>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm card-footer-action"
                      onClick={() => setSelectedInstitution(inst)}
                    >
                      View Role &amp; Facilities
                    </button>
                  </article>
                ))}
              </div>

              <h2 className="mb-2" style={{ fontSize: '1.15rem' }}>Four-School Sampling Matrix (Proposed)</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Sector</th><th>Setting</th><th>Schools</th><th>Focus</th></tr>
                  </thead>
                  <tbody>
                    {FOUR_SCHOOL_SAMPLING_MATRIX.map((row) => (
                      <tr key={`${row.sector}-${row.setting}`}>
                        <td><strong>{row.sector}</strong></td>
                        <td>{row.setting}</td>
                        <td>{row.count}</td>
                        <td className="text-sm muted">{row.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: ETHICS & SAFETY */}
          {activeTab === 'ethics' && (
            <div role="tabpanel">
              <div className="grid grid-2 mb-4" style={{ gap: '1.25rem' }}>
                <div className="card card-accent" style={{ padding: '1.25rem 1.35rem' }}>
                  <h2 className="mb-2" style={{ fontSize: '1.12rem' }}>Informed Consent &amp; Student Safeguards</h2>
                  <p className="text-sm muted mb-0" style={{ lineHeight: 1.65 }}>
                    Written parental consent and student assent are mandatory. Participation is voluntary inside regular Value Education or PT periods with right to withdraw at any time.
                  </p>
                </div>
                <div className="card card-navy-accent" style={{ padding: '1.25rem 1.35rem' }}>
                  <h2 className="mb-2" style={{ fontSize: '1.12rem' }}>Screen-Time &amp; AI Limits</h2>
                  <p className="text-sm muted mb-0" style={{ lineHeight: 1.65 }}>
                    Usage is capped at <strong>45 min/week</strong> and <strong>10 min/assessment</strong>. No AI or algorithm may diagnose, modify screening scores, suppress Red Flags, or close referrals.
                  </p>
                </div>
              </div>

              <div className="grid grid-3 mb-4" style={{ gap: '1.25rem' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Psychological Firewall</h3>
                  <p className="text-sm muted mb-0">Every scenario must score I-CVI ≥ 0.78 via blinded review before school use.</p>
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Peer-Buddy Inclusion</h3>
                  <p className="text-sm muted mb-0">High-contrast Tamil visuals and Peer-Buddy pairing support diverse learners.</p>
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Masked Teacher View</h3>
                  <p className="text-sm muted mb-0">Teachers see masked follow-up alerts only — never scores or clinical notes.</p>
                </div>
              </div>

              <details className="timeline-item" style={{ borderLeftColor: 'var(--g-teal)' }}>
                <summary className="timeline-trigger" style={{ fontWeight: 600, listStyle: 'none' }}>
                  <span>View Red Flag Referral Flow Diagram</span>
                  <span className="badge badge-slate">Expand</span>
                </summary>
                <div className="timeline-body">
                  <div className="mt-3">
                    <DiagramSvg id="redflag" />
                  </div>
                </div>
              </details>
            </div>
          )}

          {selectedInstitution && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedInstitution(null)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="mb-0">{selectedInstitution.shortName}</h2>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setSelectedInstitution(null)}
                    aria-label="Close institution details"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <p className="text-sm muted">{selectedInstitution.name} · {selectedInstitution.location}</p>
                <span className="badge badge-teal mb-3">{selectedInstitution.roleTitle}</span>
                <h4>Key Facilities</h4>
                <ul className="text-sm">
                  {selectedInstitution.facilities.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <h4 className="mt-3">Project Responsibilities</h4>
                <ul className="text-sm">
                  {selectedInstitution.responsibilities.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
