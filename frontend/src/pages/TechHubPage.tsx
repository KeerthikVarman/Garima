import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Stethoscope,
  BookOpen,
  ClipboardCheck,
  Building2,
  ShieldCheck,
  Lock,
  Info,
  X,
} from 'lucide-react';
import {
  FOUR_SCHOOL_SAMPLING_MATRIX,
  INSTITUTIONS,
  INSTRUMENTS,
  INTERVENTION_MODULES,
  InstitutionInfo,
  PRIOR_PILOT_STUDY,
  PROJECT_META,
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

  const instrumentCats = ['All', 'Clinical Screening (Red Flag Triage)', 'Primary Research Outcome', 'Phase I/II Validation & QA'];
  const visibleInstruments = INSTRUMENTS.filter((i) => instCatFilter === 'All' || i.category === instCatFilter);

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Technology & Research Hub' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Platform &amp; Research Hub</span>
            <h1>Technology &amp; Research</h1>
            <p className="muted">
              A consolidated overview of the GARIMA platform architecture, research instruments, intervention modules, methodology, participating institutions, and ethical safeguards.
            </p>
          </div>

          <div className="filter-bar" role="tablist" aria-label="Technology and protocol sections">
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

          {/* TAB 1: ARCHITECTURE — Moderate, clear, professional overview */}
          {activeTab === 'tech' && (
            <div role="tabpanel">
              <div className="callout callout-navy mb-4">
                <strong>Platform Overview:</strong> The GARIMA application is a secure, offline-capable digital system designed for schools and clinics. It supports teacher-led sessions, protects student responses during low-connectivity use, and routes approved screening alerts strictly to authorized clinicians.
              </div>

              <div className="grid grid-2 mb-4">
                <div className="card card-accent">
                  <h3>1. Offline-Capable Classroom Use</h3>
                  <p className="text-sm muted mb-0">
                    Runs on standard school tablets, desktops, and phones. Students can complete assessments during internet outages, and entries synchronize safely once connectivity returns.
                  </p>
                </div>
                <div className="card card-navy-accent">
                  <h3>2. Role-Based Privacy Controls</h3>
                  <p className="text-sm muted mb-0">
                    Students access only their own assigned assessment. Teachers view attendance and masked follow-up prompts — <strong>never clinical scores or item responses</strong>.
                  </p>
                </div>
                <div className="card card-navy-accent">
                  <h3>3. De-Identified &amp; Protected Storage</h3>
                  <p className="text-sm muted mb-0">
                    Research datasets use random study codes (UIDs) separated from personal identities. Local device records are encrypted and cleared after server confirmation.
                  </p>
                </div>
                <div className="card card-accent">
                  <h3>4. Clinician-Led Decision Making</h3>
                  <p className="text-sm muted mb-0">
                    Screening rules only flag potential concerns based on approved thresholds. Qualified clinicians at DMHP and JIPMER review every case — the software never diagnoses or closes referrals autonomously.
                  </p>
                </div>
              </div>

              <div className="card mb-4" style={{ height: 'auto' }}>
                <DiagramSvg id="logical" />
              </div>

              <h2>Core System Components</h2>
              <div className="table-wrap mb-4">
                <table className="data-table">
                  <thead><tr><th>Component</th><th>Institutional Role</th></tr></thead>
                  <tbody>
                    <tr><td><strong>Role-Specific Portals</strong></td><td>Dedicated interfaces for students, teachers, clinicians, and research coordinators.</td></tr>
                    <tr><td><strong>Authentication &amp; Access Checks</strong></td><td>Verifies user identity, school assignment, and role permissions on every request.</td></tr>
                    <tr><td><strong>Operational Database</strong></td><td>Maintains canonical records while keeping personal identities separate from research tables.</td></tr>
                    <tr><td><strong>Encrypted Offline Storage</strong></td><td>Temporarily protects tablet responses during outages, prevents duplicates, and clears after sync.</td></tr>
                    <tr><td><strong>Audit &amp; Monitoring Log</strong></td><td>Records access, referrals, and de-identified exports to support institutional oversight.</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <Link to="/platform" className="btn btn-primary btn-sm">View Platform Workflow →</Link>
                <a href="/api/docs" className="btn btn-outline btn-sm" target="_blank" rel="noreferrer">
                  <Lock size={14} aria-hidden="true" /> Technical API Reference
                </a>
              </div>

              <details className="timeline-item" style={{ borderLeftColor: 'var(--g-navy)' }}>
                <summary className="timeline-trigger" style={{ fontWeight: 700, listStyle: 'none' }}>
                  <span>For Technical Reviewers: Detailed Engineering Reference</span>
                  <span className="badge badge-slate">Expand</span>
                </summary>
                <div className="timeline-body">
                  <div className="grid grid-2 mt-3 mb-3">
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
                  <h4 className="mb-1">Decisions Requiring Institutional Sign-Off (Appendix C)</h4>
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
              <div className="grid grid-2 mb-4">
                <div className="card">
                  <h3>National Context &amp; RKSK Gap</h3>
                  <p className="text-sm">
                    India has <strong>253 million adolescents</strong>. In NMHS 2015–16 (4 surveyed states for adolescents), <strong>7.3% aged 13–17</strong> had mental disorders requiring referral and treatment. Existing RKSK sessions often fall back on didactic lectures — improving literacy without reducing stigma or driving formal help-seeking.
                  </p>
                </div>
                <div className="card card-accent">
                  <h3>Empathy-Attitude-Action Theory of Change</h3>
                  <p className="text-sm">
                    Teacher-facilitated <strong>perspective-taking role-play</strong> builds empathy first, softens stigma, and connects adolescents directly to formal local services (AFHCs, DMHP Villupuram, and JIPMER).
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {PROJECT_META.keywords.map((kw) => (
                      <span className="badge badge-teal" key={kw}>{kw}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card card-navy-accent mb-4" style={{ height: 'auto' }}>
                <div className="flex justify-between flex-wrap gap-2 items-center mb-2">
                  <h2 className="mb-0">Prior Published Pilot Study (Completed Foundation)</h2>
                  <span className="badge badge-ok">{PRIOR_PILOT_STUDY.status}</span>
                </div>
                <p className="text-sm" style={{ fontWeight: 600 }}>{PRIOR_PILOT_STUDY.title}</p>
                <p className="text-xs muted">{PRIOR_PILOT_STUDY.citation}</p>
                <div className="grid grid-2 mt-2">
                  <div>
                    <p className="text-sm mb-1">{PRIOR_PILOT_STUDY.setting} · <strong>{PRIOR_PILOT_STUDY.sample}</strong>.</p>
                    <ul className="text-sm">
                      {PRIOR_PILOT_STUDY.arms.map((a) => <li key={a}>{a}</li>)}
                    </ul>
                    <p className="text-xs muted mb-0"><strong>Funding:</strong> {PRIOR_PILOT_STUDY.funding}</p>
                  </div>
                  <div className="flex" style={{ flexDirection: 'column', gap: '0.55rem' }}>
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
                <div className="card"><span className="badge badge-navy mb-2">Clinical Screening</span><p className="text-sm mb-0">PHQ-9, GAD-7, and Y-PSC identify acute distress for active referral — not diagnostic labels.</p></div>
                <div className="card"><span className="badge badge-teal mb-2">Research Measurement</span><p className="text-sm mb-0">RIBS, MAKS, CAMI, and GHSQ measure longitudinal shifts at baseline, 3 months, and 6 months.</p></div>
                <div className="card"><span className="badge badge-slate mb-2">Clinical Diagnosis</span><p className="text-sm mb-0">Performed ONLY by qualified clinicians outside automated algorithms.</p></div>
              </div>

              <h2>Standardized Instruments &amp; Validation Scales</h2>
              <div className="filter-bar mt-2">
                {instrumentCats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`filter-pill ${instCatFilter === c ? 'active' : ''}`}
                    onClick={() => setInstCatFilter(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="grid grid-2">
                {visibleInstruments.map((inst) => (
                  <article className="card" key={inst.code}>
                    <div className="flex justify-between items-center flex-wrap gap-2 mb-1">
                      <h3 className="mb-0">{inst.code} — {inst.fullName}</h3>
                      <span className="badge badge-navy">{inst.items}</span>
                    </div>
                    <span className={`badge ${inst.category.startsWith('Clinical') ? 'badge-navy' : inst.category.startsWith('Primary') ? 'badge-teal' : 'badge-slate'} mb-2`}>
                      {inst.category}
                    </span>
                    <p className="text-sm mb-1"><strong>Purpose:</strong> {inst.purpose}</p>
                    <p className="text-sm mb-1"><strong>Role:</strong> {inst.roleInGarima}</p>
                    <p className="text-xs mb-0" style={{ color: 'var(--g-teal)', fontWeight: 600 }}>{inst.importantNote}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: MODULES (All 4 inline — zero redirections!) */}
          {activeTab === 'modules' && (
            <div role="tabpanel">
              <div className="callout callout-navy mb-3">
                <strong>Content Validation Gate:</strong> Full clinical role-play scripts are intentionally <strong>not published</strong> prior to Phase I blinded Nominal Group Technique (NGT) validation (I-CVI ≥ 0.78).
              </div>
              <div className="flex" style={{ flexDirection: 'column', gap: '1.25rem' }}>
                {INTERVENTION_MODULES.map((m) => (
                  <article className="card card-accent" key={m.slug} style={{ height: 'auto' }}>
                    <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="badge badge-navy">Week {m.order}</span>
                        <h2 className="mb-0" style={{ fontSize: '1.35rem' }}>{m.title}</h2>
                      </div>
                      <span className="badge badge-teal">{m.duration}</span>
                    </div>
                    <p className="text-sm muted mb-2">{m.tagline}</p>
                    <div className="grid grid-2 mb-2">
                      <div>
                        <h4>Objective</h4>
                        <p className="text-sm mb-0">{m.objective}</p>
                      </div>
                      <div>
                        <h4>Expected Learning Outcome</h4>
                        <p className="text-sm mb-0">{m.learningOutcome}</p>
                      </div>
                    </div>
                    <div className="grid grid-2">
                      <div>
                        <h4>Teacher Facilitation</h4>
                        <ul className="text-sm">
                          {m.teacherFacilitation.map((t) => <li key={t}>{t}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4>Student Participation &amp; Inclusion</h4>
                        <ul className="text-sm">
                          {m.studentParticipation.map((s) => <li key={s}>{s}</li>)}
                          {m.inclusivityNotes.slice(0, 1).map((n) => <li key={n}>{n}</li>)}
                        </ul>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: METHODOLOGY */}
          {activeTab === 'methodology' && (
            <div role="tabpanel">
              <div className="grid grid-3 mb-4">
                <div className="card card-accent">
                  <span className="badge badge-teal mb-2">Year 1 · Phase I</span>
                  <h3>Pre-Assessment &amp; Validation</h3>
                  <ul className="text-sm mb-0">
                    <li>Focus group discussions with <strong>16–20 teachers</strong> on classroom barriers.</li>
                    <li>Expert panel review (<strong>8–10 specialists</strong>) for safety and cultural fit.</li>
                    <li>Only validated items (I-CVI ≥ 0.78) proceed to app integration.</li>
                  </ul>
                </div>
                <div className="card card-navy-accent">
                  <span className="badge badge-navy mb-2">Year 2 · Phase II</span>
                  <h3>App Co-Design &amp; Training</h3>
                  <ul className="text-sm mb-0">
                    <li>Build the offline-capable app with screen-time safeguards.</li>
                    <li>Usability testing with <strong>20 students &amp; 10 teachers</strong> (SUS target &gt; 68).</li>
                    <li>Train-the-Trainer workshops for pilot school educators.</li>
                  </ul>
                </div>
                <div className="card card-accent">
                  <span className="badge badge-teal mb-2">Year 3 · Phase III</span>
                  <h3>Pilot Study &amp; Follow-Up</h3>
                  <ul className="text-sm mb-0">
                    <li>Four weekly sessions with <strong>150 students</strong> across 4 schools.</li>
                    <li>Baseline screening and active referrals to DMHP &amp; JIPMER.</li>
                    <li>Outcome evaluation at <strong>baseline, 3 months, and 6 months</strong>.</li>
                  </ul>
                </div>
              </div>

              <div className="card mb-4" style={{ height: 'auto' }}>
                <h2>Sample Size Estimation (Step-by-Step)</h2>
                <div className="grid grid-3 mt-2">
                  <div style={{ background: 'var(--g-bg)', padding: '1rem', borderRadius: 8, border: '1px solid var(--g-border)' }}>
                    <div className="stat-value">80</div>
                    <div className="stat-label">Step 1 · Base Sample</div>
                    <p className="text-xs muted mb-0">Repeated measures, Cohen’s f = 0.25, α = 0.05, 80% power.</p>
                  </div>
                  <div style={{ background: 'var(--g-bg)', padding: '1rem', borderRadius: 8, border: '1px solid var(--g-border)' }}>
                    <div className="stat-value">116</div>
                    <div className="stat-label">Step 2 · Design Effect (1.45)</div>
                    <p className="text-xs muted mb-0">Deff = 1 + (n − 1) × ICC with ICC = 0.05, cluster ~30.</p>
                  </div>
                  <div style={{ background: 'var(--g-teal-light)', padding: '1rem', borderRadius: 8, border: '1px solid var(--g-teal-border)' }}>
                    <div className="stat-value">150</div>
                    <div className="stat-label">Step 3 · Final Target (+25% Attrition)</div>
                    <p className="text-xs muted mb-0">~35–40 students per school across 4 schools.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-2">
                <div className="card">
                  <h3>Data Quality Assurance (DQA)</h3>
                  <ul className="text-sm">
                    <li><strong>48-Hour Transcription Rule:</strong> Verbatim transcription/translation + double-coding in NVivo.</li>
                    <li><strong>Blinded NGT Polling:</strong> Eliminates seniority/halo bias.</li>
                    <li><strong>Hard-Coded Field Lock:</strong> Next stays disabled until mandatory items are answered.</li>
                    <li><strong>Temporal Lockouts &amp; ITT + MI:</strong> Prevents premature follow-ups and attrition bias.</li>
                  </ul>
                </div>
                <div className="card">
                  <h3>Data Management Plan (DMP)</h3>
                  <ul className="text-sm">
                    <li><strong>Custodian:</strong> Principal Investigator (SMVMCH).</li>
                    <li><strong>Random UIDs:</strong> Encrypted Master Key stored separately offline.</li>
                    <li><strong>Audio &amp; Cache Wipes:</strong> Original FGD audio wiped post-verification; device cache purged post-sync.</li>
                    <li><strong>ICMR Retention:</strong> Anonymized data kept 5 yrs post-publication; Master Key destroyed 6 months post-final follow-up.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INSTITUTIONS */}
          {activeTab === 'institutions' && (
            <div role="tabpanel">
              <div className="grid grid-2 mb-4">
                {INSTITUTIONS.map((inst) => (
                  <article className="card card-accent card-hover" key={inst.id}>
                    <span className="badge badge-navy mb-2">{inst.location}</span>
                    <h2>{inst.shortName}</h2>
                    <p className="text-sm" style={{ fontWeight: 600 }}>{inst.name}</p>
                    <p className="text-sm muted">{inst.roleTitle}</p>
                    <p className="text-xs muted mb-2"><strong>Investigators:</strong> {inst.investigators.join(' · ')}</p>
                    <button type="button" className="btn btn-outline btn-sm card-footer-action" onClick={() => setSelectedInstitution(inst)}>
                      View Facilities &amp; Role
                    </button>
                  </article>
                ))}
              </div>

              <h2>Four-School Stratified Sampling Matrix (Proposed)</h2>
              <div className="table-wrap mt-2">
                <table className="data-table">
                  <thead><tr><th>Sector</th><th>Setting</th><th>Target Count</th><th>Selection Rationale</th></tr></thead>
                  <tbody>
                    {FOUR_SCHOOL_SAMPLING_MATRIX.map((row) => (
                      <tr key={`${row.sector}-${row.setting}`}>
                        <td><strong>{row.sector}</strong></td>
                        <td>{row.setting}</td>
                        <td>{row.count} school</td>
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
              <div className="card mb-4" style={{ height: 'auto' }}>
                <DiagramSvg id="redflag" />
              </div>

              <div className="grid grid-2 mb-4">
                <div className="card card-accent">
                  <h3>Informed Consent &amp; Student Safeguards</h3>
                  <ul className="text-sm mb-0">
                    <li>Written consent from <strong>parents/guardians</strong> and assent from <strong>students</strong>.</li>
                    <li>Voluntary participation with the right to withdraw at any time.</li>
                    <li>Delivered within Value Education or PT periods without academic disruption.</li>
                  </ul>
                </div>
                <div className="card card-navy-accent">
                  <h3>Screen-Time &amp; Platform Limits</h3>
                  <ul className="text-sm mb-0">
                    <li>Usage capped at <strong>45 min/week</strong> and <strong>10 min/assessment</strong> (configurable).</li>
                    <li>Offline design prevents unrestricted web browsing on project tablets.</li>
                    <li>Authorized clinicians review all alerts; software never diagnoses.</li>
                  </ul>
                </div>
              </div>

              <div className="callout callout-navy mb-4">
                <strong><Info size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />AI &amp; Automation Governance:</strong>{' '}
                No AI, machine learning model, or knowledge graph may diagnose adolescents, alter validated screening scores, suppress Red Flag alerts, or autonomously close clinical referrals. Notification failures never silently close an active case.
              </div>

              <div className="grid grid-3">
                <div className="card card-accent">
                  <ShieldCheck size={20} color="#0f766e" aria-hidden="true" />
                  <h3 className="mt-1">Psychological Firewall</h3>
                  <p className="text-sm muted mb-0">Every module item must score I-CVI ≥ 0.78 via blinded expert consensus before student delivery.</p>
                </div>
                <div className="card card-accent">
                  <ShieldCheck size={20} color="#0f766e" aria-hidden="true" />
                  <h3 className="mt-1">Peer-Buddy Inclusion</h3>
                  <p className="text-sm muted mb-0">High-contrast localized visual aids and Peer-Buddy pairing support slow learners without secondary stigma.</p>
                </div>
                <div className="card card-accent">
                  <ShieldCheck size={20} color="#0f766e" aria-hidden="true" />
                  <h3 className="mt-1">No Teacher Score Exposure</h3>
                  <p className="text-sm muted mb-0">Teachers see masked follow-up prompts only — never scores, item answers, or clinical notes.</p>
                </div>
              </div>
            </div>
          )}

          {selectedInstitution && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedInstitution(null)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="mb-0">{selectedInstitution.shortName}</h2>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedInstitution(null)} aria-label="Close institution details">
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
