import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  FileText,
  ImagePlus,
  Mail,
  MapPin,
  Calendar,
  Maximize2,
  ShieldCheck,
  Trash2,
  X,
  Send,
  Info,
} from 'lucide-react';
import {
  AMA_REFERENCES,
  FOUR_SCHOOL_SAMPLING_MATRIX,
  INSTITUTIONS,
  INTERVENTION_MODULES,
  InstitutionInfo,
  PROJECT_META,
} from '../data/garimaData';
import { Breadcrumbs } from '../components/SiteLayout';
import { Link } from '../components/Router';
import { DiagramSvg } from '../components/ArchitectureDiagrams';
import { apiRequest } from '../lib/api';

export function ModulesPage() {
  return (
    <>
      <Breadcrumbs trail={[{ label: 'Intervention Modules' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Experiential Role-Play Curriculum</span>
            <h1>Four Weekly Intervention Modules</h1>
            <p className="muted">
              Each module occupies one 45-minute Value Education or Physical Training period per week, facilitated by trained school teachers using high-contrast Tamil visual aids and Peer-Buddy pairing.
            </p>
          </div>

          <div className="callout callout-navy mb-3">
            <strong>Content Validation Gate:</strong> Full clinical role-play scripts are intentionally <strong>not published</strong> prior to Phase I blinded Nominal Group Technique (NGT) validation (threshold: Item-Level CVI ≥ 0.78).
          </div>

          <div className="grid grid-2">
            {INTERVENTION_MODULES.map((m) => (
              <article className="card card-accent card-hover" key={m.slug}>
                <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
                  <span className="badge badge-navy">Module {m.order}</span>
                  <span className="badge badge-teal">Pending Phase I CVI ≥ 0.78</span>
                </div>
                <h2>{m.title}</h2>
                <p className="text-xs muted mb-1">{m.duration}</p>
                <p className="text-sm">{m.objective}</p>
                <div className="card-footer-action">
                  <Link to={`/modules/${m.slug}`} className="btn btn-primary btn-sm">
                    Open Dedicated Module Page →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function ModuleDetailPage({ slug }: { slug: string }) {
  const mod = INTERVENTION_MODULES.find((m) => m.slug === slug);
  if (!mod) {
    return (
      <section className="section">
        <div className="container">
          <div className="card">
            <h1>Module Not Found</h1>
            <p className="muted">Return to the Intervention Modules overview to browse all four curriculum modules.</p>
            <Link to="/modules" className="btn btn-primary btn-sm">Back to Modules</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Intervention Modules', to: '/modules' }, { label: mod.title }]} />
      <section className="section">
        <div className="container">
          <div className="flex flex-wrap gap-2 mb-2">
            <span className="badge badge-navy">Module {mod.order} of 4</span>
            <span className="badge badge-teal">{mod.duration}</span>
            <span className="badge badge-slate">{mod.status}</span>
          </div>
          <h1>{mod.title}</h1>
          <p className="muted" style={{ fontSize: '1.05rem', maxWidth: 760 }}>{mod.tagline}</p>

          <div className="grid grid-2 mt-3">
            <div className="card card-accent">
              <h3>Objective</h3>
              <p className="text-sm mb-0">{mod.objective}</p>
            </div>
            <div className="card card-navy-accent">
              <h3>Expected Learning Outcome</h3>
              <p className="text-sm mb-0">{mod.learningOutcome}</p>
            </div>
          </div>

          <div className="grid grid-2 mt-3">
            <div className="card">
              <h3>Teacher Facilitation Role</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.2rem', marginBottom: 0 }}>
                {mod.teacherFacilitation.map((t) => <li key={t} style={{ marginBottom: '0.4rem' }}>{t}</li>)}
              </ul>
            </div>
            <div className="card">
              <h3>Student Participation</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.2rem', marginBottom: 0 }}>
                {mod.studentParticipation.map((s) => <li key={s} style={{ marginBottom: '0.4rem' }}>{s}</li>)}
              </ul>
            </div>
          </div>

          <div className="callout mt-3">
            <strong>Inclusivity &amp; Script Governance:</strong>
            <ul className="text-sm mt-1 mb-0" style={{ paddingLeft: '1.2rem' }}>
              {mod.inclusivityNotes.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {INTERVENTION_MODULES.map((m) => (
              <Link key={m.slug} to={`/modules/${m.slug}`} className={`btn btn-sm ${m.slug === mod.slug ? 'btn-navy' : 'btn-outline'}`}>
                {m.order}. {m.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function MethodologyPage() {
  return (
    <>
      <Breadcrumbs trail={[{ label: 'Research Methodology' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Multi-Phase Mixed-Methods Development Research</span>
            <h1>Research Methodology, DQA &amp; Data Management</h1>
            <p className="muted">
              A sequential three-year framework progressing from qualitative exploration and expert consensus (Year 1) through Human-Centered Design and usability engineering (Year 2) to a non-randomized prospective pilot (Year 3).
            </p>
          </div>

          <div className="grid grid-3 mb-4">
            <div className="card card-accent">
              <span className="badge badge-teal mb-2">Phase I · Year 1</span>
              <h3>Needs Assessment &amp; Validation</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.1rem', marginBottom: 0 }}>
                <li><strong>FGDs:</strong> 16–20 educators (2 groups × 8–10); thematic saturation via Braun &amp; Clarke (NVivo).</li>
                <li><strong>NGT Expert Panel:</strong> 8–10 experts; blinded 4-point Likert ratings.</li>
                <li><strong>Threshold:</strong> I-CVI ≥ 0.78 required to retain curriculum items.</li>
              </ul>
            </div>
            <div className="card card-navy-accent">
              <span className="badge badge-navy mb-2">Phase II · Year 2</span>
              <h3>HCD, Usability &amp; Training</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.1rem', marginBottom: 0 }}>
                <li><strong>SUS Beta Cohort:</strong> N = 30 (20 adolescents with equal gender representation + 10 teachers).</li>
                <li><strong>Usability Gate:</strong> Mean System Usability Scale score &gt; 68 (Nielsen’s engineering basis).</li>
                <li><strong>OSAR Competency:</strong> 100% pass rating required prior to Phase III delivery.</li>
              </ul>
            </div>
            <div className="card card-accent">
              <span className="badge badge-teal mb-2">Phase III · Year 3</span>
              <h3>Prospective Repeated-Measures Pilot</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.1rem', marginBottom: 0 }}>
                <li><strong>Cohort:</strong> Target N = 150 adolescents (aged 13–16, Classes 9–10, Tamil proficient) across 4 schools.</li>
                <li><strong>Waves:</strong> Baseline, 3 months, 6 months (RIBS, MAKS, CAMI, GHSQ).</li>
                <li><strong>Safety:</strong> Baseline Red Flag triage (PHQ-9, GAD-7, Y-PSC).</li>
              </ul>
            </div>
          </div>

          <div className="card mb-4">
            <h2>Phase III Sample Size Estimation (Step-by-Step)</h2>
            <div className="grid grid-3 mt-2">
              <div style={{ background: 'var(--g-bg)', padding: '1rem', borderRadius: 8, border: '1px solid var(--g-border)' }}>
                <div className="stat-value">80</div>
                <div className="stat-label">Step 1 · Base Sample</div>
                <p className="text-xs muted mb-0">Repeated measures across 3 waves, Cohen’s f = 0.25, α = 0.05, 80% power.</p>
              </div>
              <div style={{ background: 'var(--g-bg)', padding: '1rem', borderRadius: 8, border: '1px solid var(--g-border)' }}>
                <div className="stat-value">116</div>
                <div className="stat-label">Step 2 · Design Effect (Deff = 1.45)</div>
                <p className="text-xs muted mb-0">Accounts for intra-school clustering: Deff = 1 + (n − 1) × ICC with ICC = 0.05, cluster ~30.</p>
              </div>
              <div style={{ background: 'var(--g-teal-light)', padding: '1rem', borderRadius: 8, border: '1px solid var(--g-teal-border)' }}>
                <div className="stat-value">150</div>
                <div className="stat-label">Step 3 · Final Target (+25% Attrition)</div>
                <p className="text-xs muted mb-0">~35–40 students per school across 4 schools for robust 6-month follow-up power.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-2">
            <div className="card">
              <h3>Data Quality Assurance (DQA)</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.15rem', marginBottom: 0 }}>
                <li><strong>48-Hour Transcription Rule:</strong> FGD audio transcribed/translated verbatim within 48 hrs; independent double-coding in NVivo.</li>
                <li><strong>Blinded NGT Polling:</strong> Eliminates seniority/halo bias in CVI scores.</li>
                <li><strong>Hardware Standardization:</strong> Project-issued tablets during SUS usability testing.</li>
                <li><strong>Hard-Coded Field Constraints:</strong> Digital &ldquo;Next&rdquo; stays locked until mandatory items are answered.</li>
                <li><strong>Temporal Lockouts:</strong> 3- and 6-month surveys unlock strictly on schedule.</li>
                <li><strong>ITT + Multiple Imputation:</strong> Intention-to-Treat analysis prevents survivorship bias in GEE/LMM models.</li>
              </ul>
            </div>
            <div className="card">
              <h3>Data Management Plan (DMP) &amp; Retention</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.15rem', marginBottom: 0 }}>
                <li><strong>Data Custodian:</strong> Principal Investigator (Dr. Velprashanth Venkatesan, SMVMCH).</li>
                <li><strong>Random UIDs:</strong> Main research dataset carries UIDs only; encrypted Master Key held separately offline at SMVMCH.</li>
                <li><strong>Audio Destruction:</strong> Original FGD recordings wiped permanently once de-identified transcripts are verified.</li>
                <li><strong>Post-Sync Tablet Wipe:</strong> Encrypted local payloads purged after confirmed server receipt.</li>
                <li><strong>ICMR Retention:</strong> Anonymized datasets retained 5 years post-publication; Master Key destroyed exactly 6 months after final follow-up completes.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function InstitutionsPage() {
  const [selected, setSelected] = useState<InstitutionInfo | null>(null);

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Participating Institutions' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Inter-Institutional Framework</span>
            <h1>Participating Institutions &amp; Study Area</h1>
            <p className="muted">
              Four collaborating institutions spanning academic psychiatry, computer engineering, tertiary child psychiatry, and district public health across <strong>{PROJECT_META.studyArea}</strong>.
            </p>
          </div>

          <div className="grid grid-2 mb-4">
            {INSTITUTIONS.map((inst) => (
              <article className="card card-accent card-hover" key={inst.id}>
                <span className="badge badge-navy mb-2">{inst.location}</span>
                <h2>{inst.shortName}</h2>
                <p className="text-sm" style={{ fontWeight: 600 }}>{inst.name}</p>
                <p className="text-sm muted">{inst.roleTitle}</p>
                <p className="text-xs muted mb-2"><strong>Investigators:</strong> {inst.investigators.join(' · ')}</p>
                <div className="card-footer-action">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(inst)}>
                    View Facilities &amp; Role
                  </button>
                </div>
              </article>
            ))}
          </div>

          <h2>Phase III Four-School Stratified Sampling Matrix (Proposed)</h2>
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

          {selected && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="mb-0">{selected.shortName}</h2>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(null)} aria-label="Close institution details">
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <p className="text-sm muted">{selected.name} · {selected.location}</p>
                <span className="badge badge-teal mb-3">{selected.roleTitle}</span>
                <h4>Key Facilities</h4>
                <ul className="text-sm" style={{ paddingLeft: '1.2rem' }}>
                  {selected.facilities.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <h4 className="mt-3">Project Responsibilities</h4>
                <ul className="text-sm" style={{ paddingLeft: '1.2rem', marginBottom: 0 }}>
                  {selected.responsibilities.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function EthicsSafetyPage() {
  return (
    <>
      <Breadcrumbs trail={[{ label: 'Ethics & Safety' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Safeguarding Adolescents &amp; Clinical Integrity</span>
            <h1>Ethics, Privacy &amp; Red Flag Safety Protocol</h1>
            <p className="muted">Human-subjects research protections built into both the study protocol and the software architecture.</p>
          </div>

          <div className="card mb-4">
            <DiagramSvg id="redflag" />
          </div>

          <div className="grid grid-2 mb-4">
            <div className="card card-accent">
              <h3>Dual Consent &amp; Minor Safeguards</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.15rem', marginBottom: 0 }}>
                <li>Written, jargon-free informed consent from parents/guardians AND documented age-appropriate adolescent assent.</li>
                <li>Participants may withdraw at any time without academic or personal penalty.</li>
                <li>Educator FGD confidentiality protected via pseudonyms and permanent deletion of raw audio post-verification.</li>
                <li>Academic preservation: 4 sessions run inside Value Education or PT periods only.</li>
              </ul>
            </div>
            <div className="card card-navy-accent">
              <h3>Screen-Time Session Locks &amp; Protocol Note</h3>
              <ul className="text-sm" style={{ paddingLeft: '1.15rem', marginBottom: 0 }}>
                <li>Hard-coded weekly Session Lock caps student screen exposure and locks assessments to 10-minute windows.</li>
                <li>Offline operation prevents unrestricted browsing on school tablets.</li>
                <li><strong>Protocol reconciliation note:</strong> Proposal p. 7 mentions <em>60 min/week</em> while pp. 8, 11–13, 15, 17, and 28 specify <em>45 min/week</em>. Configurable caps default to <strong>45 min/week</strong> and <strong>10 min/assessment</strong>.</li>
              </ul>
            </div>
          </div>

          <div className="callout callout-navy mb-4">
            <strong><Info size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />AI &amp; Automation Governance:</strong>{' '}
            No artificial intelligence, machine learning model, or knowledge graph is permitted to diagnose adolescents, modify validated screening scores, suppress Red Flag alerts, or autonomously close clinical referrals. Notification delivery failures <strong>never silently close</strong> an active Red Flag case — alerts stay persistently visible for clinician review.
          </div>

          <div className="grid grid-3">
            <div className="card card-accent">
              <ShieldCheck size={20} color="#0f766e" aria-hidden="true" />
              <h3 className="mt-1">Psychological Firewall</h3>
              <p className="text-sm muted mb-0">Every module item must achieve I-CVI ≥ 0.78 via blinded expert panel review before reaching students.</p>
            </div>
            <div className="card card-accent">
              <ShieldCheck size={20} color="#0f766e" aria-hidden="true" />
              <h3 className="mt-1">Inclusion via Peer-Buddy</h3>
              <p className="text-sm muted mb-0">High-contrast localized comic aids and Peer-Buddy pairing ensure slow learners are supported without secondary stigma.</p>
            </div>
            <div className="card card-accent">
              <ShieldCheck size={20} color="#0f766e" aria-hidden="true" />
              <h3 className="mt-1">No Teacher Score Exposure</h3>
              <p className="text-sm muted mb-0">Teachers receive only masked follow-up prompts — never PHQ-9/GAD-7/Y-PSC scores, item responses, or clinical notes.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

interface GalleryPhoto {
  id: string;
  title: string;
  category: string;
  location: string | null;
  eventDate: string | null;
  description: string;
  mimeType: string;
  imageDataUrl: string;
  createdAt: string;
}

const GALLERY_CATEGORIES = ['All', 'School Visits', 'Teacher Workshops', 'Events & Meetings', 'Field Activities', 'Other'] as const;

export function ResourcesPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState<string>('All');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [refSearch, setRefSearch] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add-photo form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('School Visits');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [description, setDescription] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function loadPhotos() {
    setLoading(true);
    try {
      const res = await apiRequest<{ photos: GalleryPhoto[] }>('/gallery', { token: null });
      setPhotos(res.photos || []);
    } catch {
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPhotos();
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFeedback({ type: 'err', text: 'Please select a PNG, JPEG, or WebP image file.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'err', text: 'Image must be 5 MB or smaller.' });
      return;
    }
    setFeedback(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function submitPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!imageDataUrl) {
      setFeedback({ type: 'err', text: 'Please select a photo before saving.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ photo: GalleryPhoto }>('/gallery', {
        method: 'POST',
        token: null,
        body: {
          title,
          category,
          location: location || undefined,
          eventDate: eventDate || undefined,
          description,
          imageDataUrl,
        },
      });
      setPhotos((prev) => [res.photo, ...prev]);
      setTitle('');
      setLocation('');
      setEventDate('');
      setDescription('');
      setImageDataUrl('');
      setUploadOpen(false);
      setFeedback({ type: 'ok', text: `Added "${res.photo.title}" to the Gallery.` });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Unable to save photo.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function removePhoto(photo: GalleryPhoto) {
    if (!window.confirm(`Remove "${photo.title}" from the Gallery?`)) return;
    try {
      await apiRequest(`/gallery/${photo.id}`, { method: 'DELETE', token: null });
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      if (lightboxPhoto?.id === photo.id) setLightboxPhoto(null);
      setFeedback({ type: 'ok', text: `Removed "${photo.title}".` });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Unable to remove photo.' });
    }
  }

  const visiblePhotos = photos.filter((p) => catFilter === 'All' || p.category === catFilter);
  const filteredRefs = AMA_REFERENCES.filter((r) => r.toLowerCase().includes(refSearch.trim().toLowerCase()));

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Gallery & Resources' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Field Documentation &amp; Reference Library</span>
            <h1>Gallery &amp; Research Resources</h1>
            <p className="muted">
              A dedicated home for real photographs from school visits, educator inquiries, workshops, and project events — alongside authoritative proposal downloads and AMA references.
            </p>
          </div>

          {/* Real Photo Gallery Section */}
          <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
            <div>
              <h2 className="mb-1">School Visits &amp; Event Photo Gallery</h2>
              <p className="text-sm muted mb-0">
                Upload verified photographs (PNG, JPEG, or WebP) with event details and descriptions. Architecture flow diagrams are located under <Link to="/architecture" style={{ color: 'var(--g-teal)', fontWeight: 600 }}>Technology &amp; Architecture</Link>.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setFeedback(null);
                setUploadOpen(true);
              }}
            >
              <ImagePlus size={16} aria-hidden="true" /> Add Photo
            </button>
          </div>

          {feedback && (
            <div className={`callout ${feedback.type === 'ok' ? 'callout-ok' : 'callout-warn'} mb-3 text-sm`}>
              {feedback.text}
            </div>
          )}

          <div className="filter-bar">
            {GALLERY_CATEGORIES.map((c) => (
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

          {loading ? (
            <div className="card mb-4"><p className="muted mb-0">Loading gallery…</p></div>
          ) : visiblePhotos.length === 0 ? (
            <div className="gallery-empty mb-4">
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--g-teal-light)', display: 'grid', placeItems: 'center', margin: '0 auto 1rem' }}>
                <Camera size={26} color="#0f766e" aria-hidden="true" />
              </div>
              <h3 className="mb-1">
                {photos.length === 0 ? 'No Event Photos Uploaded Yet' : `No Photos in "${catFilter}"`}
              </h3>
              <p className="text-sm muted" style={{ maxWidth: 520, margin: '0 auto 1.25rem' }}>
                Real photographs from school outreach inquiries, educator discussions, workshops, and project milestones will be added here as activities take place. No placeholder stock images are used.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setUploadOpen(true)}>
                <ImagePlus size={15} aria-hidden="true" /> Add First Photo
              </button>
            </div>
          ) : (
            <div className="grid grid-3 mb-4">
              {visiblePhotos.map((photo) => (
                <article className="gallery-card" key={photo.id}>
                  <img
                    src={photo.imageDataUrl}
                    alt={photo.title}
                    className="gallery-thumb"
                    onClick={() => setLightboxPhoto(photo)}
                  />
                  <div className="gallery-body">
                    <div className="flex justify-between items-center gap-2 mb-1">
                      <span className="badge badge-teal">{photo.category}</span>
                      {photo.eventDate && (
                        <span className="text-xs muted">
                          <Calendar size={12} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} aria-hidden="true" />
                          {photo.eventDate}
                        </span>
                      )}
                    </div>
                    <h3 className="mb-1" style={{ fontSize: '1.02rem' }}>{photo.title}</h3>
                    {photo.location && (
                      <p className="text-xs muted mb-1">
                        <MapPin size={12} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} aria-hidden="true" />
                        {photo.location}
                      </p>
                    )}
                    <p className="text-sm muted" style={{ flex: 1 }}>{photo.description}</p>
                    <div className="flex justify-between items-center gap-2 mt-2">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setLightboxPhoto(photo)}>
                        <Maximize2 size={13} aria-hidden="true" /> View
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => removePhoto(photo)} aria-label={`Delete ${photo.title}`}>
                        <Trash2 size={13} aria-hidden="true" /> Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Authoritative Documents */}
          <h2 className="mt-4">Authoritative Reference Documents</h2>
          <div className="grid grid-2 mb-4">
            <div className="card card-accent flex justify-between items-center gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FileText size={19} color="#0f766e" aria-hidden="true" />
                  <h3 className="mb-0">ICMR Research Proposal (v1.0)</h3>
                </div>
                <p className="text-sm muted mb-0">Proposal ID {PROJECT_META.proposalId} · 35 pages</p>
              </div>
              <a href="/api/resources/proposal-pdf" className="btn btn-primary btn-sm">
                <Download size={15} aria-hidden="true" /> Download PDF
              </a>
            </div>
            <div className="card card-navy-accent flex justify-between items-center gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FileText size={19} color="#0b2545" aria-hidden="true" />
                  <h3 className="mb-0">Technical Architecture Baseline (v1.0)</h3>
                </div>
                <p className="text-sm muted mb-0">GARIMA Tech Details.docx · 25 pages</p>
              </div>
              <a href="/api/resources/tech-details-docx" className="btn btn-navy btn-sm">
                <Download size={15} aria-hidden="true" /> Download DOCX
              </a>
            </div>
          </div>

          <h2>AMA References from ICMR Proposal ({filteredRefs.length})</h2>
          <input
            type="search"
            className="input mb-2"
            style={{ maxWidth: 380 }}
            placeholder="Filter references by author, journal, year…"
            aria-label="Filter AMA references"
            value={refSearch}
            onChange={(e) => setRefSearch(e.target.value)}
          />
          <div className="card">
            <div className="flex" style={{ flexDirection: 'column', gap: '0.65rem' }}>
              {filteredRefs.map((r) => (
                <p key={r} className="text-sm mb-0" style={{ borderBottom: '1px solid var(--g-border)', paddingBottom: '0.55rem' }}>
                  {r}
                </p>
              ))}
            </div>
          </div>

          {/* Add Photo Modal */}
          {uploadOpen && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-photo-title" onClick={() => setUploadOpen(false)}>
              <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <h2 id="add-photo-title" className="mb-0" style={{ fontSize: '1.3rem' }}>Add Event or School Visit Photo</h2>
                    <p className="text-xs muted mb-0">Saved locally in the project database (PNG, JPEG, or WebP · max 5 MB).</p>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setUploadOpen(false)} aria-label="Close upload dialog">
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>

                <form onSubmit={submitPhoto}>
                  <div
                    className="upload-dropzone mb-3"
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                    }}
                  >
                    <ImagePlus size={26} color="#0f766e" aria-hidden="true" />
                    <p className="text-sm mb-0 mt-1" style={{ fontWeight: 600, color: 'var(--g-navy)' }}>
                      {imageDataUrl ? 'Photo selected — click to replace' : 'Click to choose a photo'}
                    </p>
                    <span className="text-xs muted">PNG, JPEG, or WebP · max 5 MB</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      aria-label="Upload photo file"
                      style={{ display: 'none' }}
                      onChange={handleFileChange}
                    />
                    {imageDataUrl && <img src={imageDataUrl} alt="Selected preview" className="upload-preview" />}
                  </div>

                  <div className="field">
                    <label htmlFor="gp-title">Photo Title *</label>
                    <input id="gp-title" className="input" required minLength={2} placeholder="e.g., Preliminary School Outreach Visit" value={title} onChange={(e) => setTitle(e.target.value)} />
                  </div>

                  <div className="grid grid-2">
                    <div className="field">
                      <label htmlFor="gp-cat">Category *</label>
                      <select id="gp-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option>School Visits</option>
                        <option>Teacher Workshops</option>
                        <option>Events &amp; Meetings</option>
                        <option>Field Activities</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="gp-date">Event Date (optional)</label>
                      <input id="gp-date" type="date" className="input" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="gp-loc">School / Location (optional)</label>
                    <input id="gp-loc" className="input" placeholder="e.g., Villupuram District / SMVMCH Seminar Hall" value={location} onChange={(e) => setLocation(e.target.value)} />
                  </div>

                  <div className="field">
                    <label htmlFor="gp-desc">Description * (min 5 characters)</label>
                    <textarea id="gp-desc" className="textarea" required minLength={5} placeholder="Describe the school visit, educator discussion, workshop, or event shown in this photo…" value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>

                  {feedback?.type === 'err' && <div className="callout callout-warn mb-2 text-sm">{feedback.text}</div>}

                  <div className="flex justify-between items-center gap-2 mt-2">
                    <button type="button" className="btn btn-outline" onClick={() => setUploadOpen(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? 'Saving Photo…' : 'Save to Gallery'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Photo Lightbox */}
          {lightboxPhoto && (
            <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setLightboxPhoto(null)}>
              <div className="modal-panel modal-panel-wide" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h2 className="mb-0" style={{ fontSize: '1.25rem' }}>{lightboxPhoto.title}</h2>
                    <div className="flex flex-wrap gap-2 items-center mt-1">
                      <span className="badge badge-teal">{lightboxPhoto.category}</span>
                      {lightboxPhoto.location && <span className="text-xs muted">{lightboxPhoto.location}</span>}
                      {lightboxPhoto.eventDate && <span className="text-xs muted">{lightboxPhoto.eventDate}</span>}
                    </div>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setLightboxPhoto(null)} aria-label="Close lightbox">
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <img
                  src={lightboxPhoto.imageDataUrl}
                  alt={lightboxPhoto.title}
                  style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', borderRadius: 10, background: '#f1f5f9' }}
                />
                <p className="text-sm mt-3 mb-0">{lightboxPhoto.description}</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [institution, setInstitution] = useState('');
  const [topic, setTopic] = useState('Research Collaboration');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');
    try {
      const res = await apiRequest<{ id: string }>('/contact', {
        method: 'POST',
        token: null,
        body: { name, email, institution: institution || undefined, topic, message },
      });
      setStatus('success');
      setFeedback(`Inquiry saved securely (Reference ID: ${res.id}). Thank you for reaching out.`);
      setName('');
      setEmail('');
      setInstitution('');
      setMessage('');
    } catch (err: any) {
      setStatus('error');
      setFeedback(err?.message || 'Unable to submit inquiry. Please verify all fields and retry.');
    }
  }

  return (
    <>
      <Breadcrumbs trail={[{ label: 'Contact' }]} />
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Institutional Coordination</span>
            <h1>Contact Project GARIMA</h1>
            <p className="muted">Connect with the central coordinating hub at Sri Manakula Vinayagar Medical College &amp; Hospital (SMVMCH) regarding research collaboration, ethics queries, or technical documentation.</p>
          </div>

          <div className="grid grid-2">
            <div className="card card-accent">
              <h3>Send a Research Inquiry</h3>
              <form onSubmit={onSubmit} noValidate={false}>
                <div className="field">
                  <label htmlFor="c-name">Full Name *</label>
                  <input id="c-name" className="input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="c-email">Email Address *</label>
                  <input id="c-email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="c-inst">Institution / School</label>
                  <input id="c-inst" className="input" value={institution} onChange={(e) => setInstitution(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="c-topic">Topic *</label>
                  <select id="c-topic" className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                    <option>Research Collaboration</option>
                    <option>School / Educator Inquiry</option>
                    <option>Clinical Referral Pathway</option>
                    <option>Technology &amp; Security Review</option>
                    <option>Ethics &amp; Data Governance</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="c-msg">Message * (min 10 characters)</label>
                  <textarea id="c-msg" className="textarea" required minLength={10} value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>

                {status === 'success' && (
                  <div className="callout callout-ok mb-2">
                    <CheckCircle2 size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
                    {feedback}
                  </div>
                )}
                {status === 'error' && <div className="callout callout-warn mb-2">{feedback}</div>}

                <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
                  <Send size={15} aria-hidden="true" />
                  {status === 'submitting' ? 'Submitting…' : 'Submit Inquiry'}
                </button>
              </form>
            </div>

            <div className="flex" style={{ flexDirection: 'column', gap: '1rem' }}>
              <div className="card">
                <h3>Principal Investigator &amp; Central Hub</h3>
                <p className="text-sm mb-1"><strong>Dr. Velprashanth Venkatesan</strong></p>
                <p className="text-sm muted mb-1">Assistant Professor, Department of Psychiatry</p>
                <p className="text-sm mb-1"><MapPin size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />Sri Manakula Vinayagar Medical College &amp; Hospital (SMVMCH), Puducherry</p>
                <p className="text-sm mb-0"><Mail size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" /><a href="mailto:mr.velprashanth@gmail.com" style={{ color: 'var(--g-teal)' }}>mr.velprashanth@gmail.com</a></p>
              </div>
              <div className="card">
                <h3>Technology &amp; Platform Lead</h3>
                <p className="text-sm mb-1"><strong>Mrs. Rajasundari Thangadurai</strong></p>
                <p className="text-sm muted mb-1">Assistant Professor, AI &amp; ML Department, Manakula Vinayagar Institute of Technology (MIT)</p>
                <p className="text-sm mb-0"><Mail size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" /><a href="mailto:trajigopi@gmail.com" style={{ color: 'var(--g-teal)' }}>trajigopi@gmail.com</a></p>
              </div>
              <div className="callout callout-navy text-sm">
                <strong>Not an Emergency Crisis Line:</strong> This research platform does not monitor emergency messages in real time. Adolescents experiencing acute distress should immediately contact a parent, school guardian, qualified doctor, local DMHP/AFHC clinic, or national emergency mental health support services.
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
