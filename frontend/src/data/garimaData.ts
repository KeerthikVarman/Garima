// Authoritative Project GARIMA research content
// Sources:
//   1. PROJECT GARIMA PROPOSAL Ver 1.0 ICMR.pdf (Proposal ID: IIRPSG(AN)-I-2026-01-03113, submitted 16-Mar-2026)
//   2. GARIMA Tech Details.docx (Version 1.0 Working Architecture Baseline, 6 August 2026)
// Strictly distinguishes completed prior pilot foundation from proposed 36-month grant activities.

export const PROJECT_META = {
  shortName: 'GARIMA',
  brandSubtitle: 'Digital Health Research Platform',
  fullTitle:
    'Project GARIMA (Gamified Adolescent Role-play Intervention for Mental health Awareness): Development, Validation, and Pilot Testing of a Tech-Enabled Experiential Intervention for Mental Health Seeking & Navigation among Adolescents',
  proposalId: 'IIRPSG(AN)-I-2026-01-03113',
  grantCall: 'ICMR SMALL Extramural Grants (ICMR ANVESHAN Extramural Grants) - 2026',
  fundingAgency: 'Indian Council of Medical Research (ICMR), Department of Health Research, MoHFW',
  submissionDate: '16-Mar-2026',
  durationMonths: 36,
  priorityArea: 'Non-Communicable Diseases (NCD) / Common mental health disorders',
  studyDesign: 'Multi-phase, mixed-methods Development Research',
  studyArea: 'Puducherry, Villupuram (Tamil Nadu), and Cuddalore (Tamil Nadu)',
  interventionLanguage: 'Tamil (primary designated intervention language)',
  keywords: [
    'Adolescent Mental Health',
    'Experiential Learning',
    'Mental Health Stigma',
    'Help-Seeking Behaviour',
    'Digital Health Intervention',
    'Service Navigation',
  ],
  platformNotice:
    'Research prototype and software sandbox. Proposed grant activities are clearly marked as planned targets, not completed clinical outcomes. This platform does not independently diagnose or prescribe treatment.',
};

export const KEY_CONTEXT_STATS = [
  {
    value: '253M',
    label: 'Adolescents in India',
    note: 'National adolescent population context cited in ICMR proposal background',
    status: 'Published Context',
  },
  {
    value: '7.3%',
    label: 'NMHS Prevalence (13–17 yrs)',
    note: 'Mental disorders needing referral and treatment (NMHS 2015–16, 4 surveyed states)',
    status: 'Published Context',
  },
  {
    value: '36 Months',
    label: 'Proposed Grant Duration',
    note: 'Three sequential 12-month phases (IIRPSG(AN)-I-2026-01-03113)',
    status: 'Proposed',
  },
  {
    value: 'N = 150',
    label: 'Phase III Pilot Target',
    note: 'Adolescents aged 13–16 across 4 schools (target accounts for Deff 1.45 & 25% attrition)',
    status: 'Target',
  },
  {
    value: '4 Modules',
    label: 'Experiential Role-Play Curriculum',
    note: 'Four weekly app-guided classroom sessions facilitated by trained teachers',
    status: 'Proposed',
  },
  {
    value: '4 Schools',
    label: 'Stratified Pilot Sites',
    note: '1 rural govt, 1 urban govt, 1 rural private, and 1 urban private across 3 districts',
    status: 'Target',
  },
];

export const PRIOR_PILOT_STUDY = {
  title:
    'Utilizing Short Experiential Teaching Methods for School Mental Health Awareness among Adolescents from Rural India – A Quasi Experimental Pilot Study',
  citation: 'Venkatesan V, Ramanathan B, Vijayan S, et al. Asian Journal of Psychiatry. 2026;117:104872. doi:10.1016/j.ajp.2026.104872',
  status: 'Completed Foundation (Self-Funded Prior Study)',
  setting: 'Two demographically comparable rural schools in Cuddalore district, Tamil Nadu',
  sample: 'N = 136 Class 10 students (aged 14–15 years)',
  arms: [
    'School 1 (Active Control): 2-hour didactic session (35 boys, 36 girls) using slides, visual aids, and Q&A.',
    'School 2 (Experimental Group): 2-hour experiential session (35 boys, 35 girls) using perspective-taking role-plays and facilitated reflection.',
  ],
  findings: [
    { label: 'Unfair Treatment Perception (Girls, Experiential)', stat: 'Z = -2.970, p = 0.003', meaning: 'Statistically significant reduction in stigma perception in the experimental female cohort.' },
    { label: 'Fear of Seeking Help (Girls, Experiential)', stat: 'Z = -2.034, p = 0.042', meaning: 'Statistically significant reduction in fear of seeking mental health help among girls.' },
    { label: 'Gender Difference in Experiential Arm', stat: 'χ² = 8.927, df = 3, p = 0.030', meaning: 'Adolescent girls responded more favorably to the safe space of collaborative role-play.' },
    { label: 'Didactic Control Arm', stat: 'No significant shift', meaning: 'Standard lecture-based delivery produced no statistically significant attitudinal change.' },
  ],
  funding: 'Investigator-initiated and self-funded (no external grant).',
};

export interface TimelinePhaseItem {
  id: string;
  year: 1 | 2 | 3;
  monthRange: string;
  title: string;
  phaseLabel: string;
  status: 'Proposed';
  objective: string;
  activities: string[];
  responsibleTeams: string[];
  deliverables: string[];
}

export const TIMELINE_ITEMS: TimelinePhaseItem[] = [
  {
    id: 'y1-m1-3',
    year: 1,
    monthRange: 'Months 1–3',
    title: 'Multi-Site Ethical Clearances & Expert Panel Recruitment',
    phaseLabel: 'Phase I · Preparation',
    status: 'Proposed',
    objective: 'Secure institutional ethics approvals across participating sites and assemble the multidisciplinary consensus panel.',
    activities: [
      'Obtain multi-site ethical clearances (SMVMCH, JIPMER, participating school permissions).',
      'Recruit purposive core panel of 8–10 experts: child psychiatrists, clinical psychologists, and senior educators.',
      'Finalize study protocol coordination and hybrid meeting logistics.',
    ],
    responsibleTeams: ['SMVMCH (PI & Clinical Team)', 'JIPMER Ethics Coordination', 'DMHP Villupuram'],
    deliverables: ['Signed multi-site ethics clearances', 'Confirmed 8–10 member NGT expert panel roster'],
  },
  {
    id: 'y1-m4-7',
    year: 1,
    monthRange: 'Months 4–7',
    title: 'Qualitative Needs Assessment (Focus Group Discussions)',
    phaseLabel: 'Phase I · Exploration',
    status: 'Proposed',
    objective: 'Identify systemic barriers, cultural taboos, and pedagogical facilitators to experiential mental health teaching in schools.',
    activities: [
      'Conduct 2 Focus Group Discussions (FGDs) with 16–20 school educators (8–10 per group) across rural/urban and government/private backgrounds.',
      'Audio-record sessions and complete verbatim transcription and Tamil-to-English translation within 48 hours.',
      'Perform independent double-coding in NVivo using Braun & Clarke’s 6-phase Thematic Analysis.',
    ],
    responsibleTeams: ['SMVMCH Clinical Team', 'JIPMER PTS-III Support'],
    deliverables: ['De-identified FGD transcripts (original audio wiped post-verification)', 'Thematic barrier & facilitator matrix'],
  },
  {
    id: 'y1-m8-10',
    year: 1,
    monthRange: 'Months 8–10',
    title: 'Nominal Group Technique & Content Validity Index (CVI)',
    phaseLabel: 'Phase I · Content Validation',
    status: 'Proposed',
    objective: 'Quantitatively establish cultural relevance, age-appropriateness, and psychological safety of all experiential modules prior to digitization.',
    activities: [
      'Run hybrid blinded Nominal Group Technique (NGT) meeting to eliminate seniority bias.',
      'Rate every scenario, visual aid, and question on a 4-point relevance Likert matrix against MoHFW RKSK guidelines.',
      'Compute I-CVI and S-CVI/Ave; revise or discard any item scoring I-CVI < 0.78.',
    ],
    responsibleTeams: ['PI (Dr. Velprashanth)', 'Expert Consensus Panel (N = 8–10)', 'Clinical Co-Investigators'],
    deliverables: ['Validated curriculum matrix (I-CVI ≥ 0.78)', 'Safety-approved role-play specification'],
  },
  {
    id: 'y1-m11-12',
    year: 1,
    monthRange: 'Months 11–12',
    title: 'Theory of Change Finalization & Application Wireframing',
    phaseLabel: 'Phase I · Handover to Tech',
    status: 'Proposed',
    objective: 'Translate validated research themes and Empathy-Attitude-Action logic into technical application wireframes.',
    activities: [
      'Finalize Theory of Change logic model mapping qualitative barriers to specific GARIMA app features.',
      'Hand over validated curriculum specifications to MIT AI & ML Lab.',
      'Complete initial UI/UX wireframes for student, teacher, and clinician flows.',
    ],
    responsibleTeams: ['SMVMCH Research Team', 'MIT Tech Lead (Mrs. Rajasundari T)'],
    deliverables: ['Finalized Theory of Change model', 'Initial GARIMA platform wireframes'],
  },
  {
    id: 'y2-m13-18',
    year: 2,
    monthRange: 'Months 13–18',
    title: 'Application Development, Offline Architecture & Digital Safeguards',
    phaseLabel: 'Phase II · Software Engineering',
    status: 'Proposed',
    objective: 'Build the low-bandwidth, offline-capable GARIMA prototype with engineered screen-time and privacy safeguards.',
    activities: [
      'Develop teacher delivery hub, student assessment PWA, clinician red-flag portal, and research admin tools.',
      'Implement offline encrypted local caching, idempotent sync, and high-contrast visual comic aids.',
      'Stress-test Session Locks (45-min weekly cap referenced across protocol; 60-min max cap noted on p. 7) and 10-minute assessment window.',
    ],
    responsibleTeams: ['MIT AI & ML Lab (Tech Lead & PTS-II)', 'SMVMCH Clinical Advisors'],
    deliverables: ['GARIMA functional prototype', 'Automated session-lock & safeguard audit logs (target 100% pass)'],
  },
  {
    id: 'y2-m19-21',
    year: 2,
    monthRange: 'Months 19–21',
    title: 'Beta Testing & System Usability Scale (SUS) Evaluation',
    phaseLabel: 'Phase II · Usability Validation',
    status: 'Proposed',
    objective: 'Assess interface usability, cognitive accessibility, and acceptability prior to school deployment.',
    activities: [
      'Recruit stratified beta cohort of N = 30 (20 adolescents with equal gender representation and 10 school teachers).',
      'Conduct moderated testing on standardized project-issued tablets with dual parental consent and adolescent assent.',
      'Measure System Usability Scale (SUS); target mean cohort score > 68 before clearing for Phase III.',
    ],
    responsibleTeams: ['SMVMCH Research Team', 'MIT Tech Lead', 'JIPMER Coordination'],
    deliverables: ['Anonymized SUS evaluation report (benchmark > 68)', 'UX refinement release build'],
  },
  {
    id: 'y2-m22-24',
    year: 2,
    monthRange: 'Months 22–24',
    title: 'Train-the-Trainer Workshops & Teacher Competency Audits',
    phaseLabel: 'Phase II · Workforce Readiness',
    status: 'Proposed',
    objective: 'Equip designated school teachers from the 4 pilot schools to act as primary facilitators.',
    activities: [
      'Deliver structured Train-the-Trainer workshops in seminar environments at SMVMCH and participating schools.',
      'Train teachers on portal navigation, experiential role-play facilitation, and classroom distress management.',
      'Evaluate competency using the Objective Structured Assessment Rubric (OSAR); target 100% pass rating.',
    ],
    responsibleTeams: ['PI & SMVMCH Clinical Team', 'DMHP Villupuram', '4 Pilot School Teachers'],
    deliverables: ['Trained facilitator cohort', 'OSAR competency pass records'],
  },
  {
    id: 'y3-m25-26',
    year: 3,
    monthRange: 'Months 25–26',
    title: 'Recruitment (N=150), Baseline Assessments & Red Flag Triage',
    phaseLabel: 'Phase III · Baseline & Safety',
    status: 'Proposed',
    objective: 'Enroll the longitudinal pilot cohort across 4 schools and execute acute psychiatric safety screening.',
    activities: [
      'Recruit target N = 150 adolescents (Classes 9–10, aged 13–16, Tamil proficient) across 1 rural private, 1 rural govt, 1 urban private, and 1 urban govt school.',
      'Assign randomly generated UIDs; store Master Key separately offline in encrypted form at SMVMCH.',
      'Run baseline stigma/help-seeking scales (RIBS, MAKS, CAMI, GHSQ) and Red Flag screening (PHQ-9, GAD-7, Y-PSC).',
      'Actively refer acute cases to DMHP Villupuram or JIPMER Child & Adolescent Psychiatry clinics.',
    ],
    responsibleTeams: ['SMVMCH Clinical Team', 'DMHP Villupuram', 'JIPMER Referral Node', 'PTS-III Field Staff'],
    deliverables: ['Consented/assented UID-linked baseline cohort', 'Active Red Flag referral registry'],
  },
  {
    id: 'y3-m27-28',
    year: 3,
    monthRange: 'Months 27–28',
    title: 'Four Weekly Teacher-Delivered Intervention Sessions',
    phaseLabel: 'Phase III · Classroom Delivery',
    status: 'Proposed',
    objective: 'Deliver the validated 4-week experiential role-play curriculum inside regular Value Education or PT periods.',
    activities: [
      'Facilitate The Label Game, Walk in My Shoes, Myths vs. Facts, and The Helping Hand (45 min weekly).',
      'Support inclusive learning through Peer-Buddy pairing and bilingual high-contrast visual narratives.',
      'Restrict project assistants strictly to tablet troubleshooting so teachers remain primary facilitators.',
    ],
    responsibleTeams: ['Trained School Teachers (Primary)', 'Field Technical Assistants'],
    deliverables: ['Session delivery & attendance logs', 'Fidelity monitoring notes'],
  },
  {
    id: 'y3-m29-33',
    year: 3,
    monthRange: 'Months 29–33',
    title: 'Three-Month & Six-Month Longitudinal Follow-Up',
    phaseLabel: 'Phase III · Follow-Up',
    status: 'Proposed',
    objective: 'Track sustainability of attitudinal shifts and real-world help-seeking referrals over 6 months.',
    activities: [
      'Unlock server-paced 3-month and 6-month follow-up digital surveys (RIBS, MAKS, CAMI, GHSQ).',
      'Enforce mandatory field validation to prevent missing items and encrypted offline sync.',
      'Track anonymized referrals navigating to DMHP Villupuram and JIPMER via app pathways.',
    ],
    responsibleTeams: ['SMVMCH Research Team', 'JIPMER & DMHP Clinical Nodes', 'MIT Backend Maintenance'],
    deliverables: ['Complete longitudinal UID-linked dataset', 'Real-world referral navigation log'],
  },
  {
    id: 'y3-m34-36',
    year: 3,
    monthRange: 'Months 34–36',
    title: 'GEE / LMM Statistical Analysis & Final Project Handover',
    phaseLabel: 'Phase III · Analysis & Policy',
    status: 'Proposed',
    objective: 'Evaluate preliminary efficacy and deliver the validated GARIMA intervention package for RKSK scaling.',
    activities: [
      'Perform Intention-to-Treat analysis with Multiple Imputation for attrition/missing follow-ups.',
      'Run Linear Mixed Effects Models (LMM) / Generalized Estimating Equations (GEE) including Gender × Time moderation (p < 0.05).',
      'Compile validated prototype, training manuals, and referral SOP for handover to State/Central Health Societies; schedule Master Key destruction 6 months post-final follow-up.',
    ],
    responsibleTeams: ['PI & SMVMCH Team', 'MIT Tech Team', 'All Participating Institutions'],
    deliverables: ['GEE/LMM efficacy report & manuscripts', 'Validated GARIMA RKSK handover package', 'Proposed NIC server migration roadmap'],
  },
];

export interface Investigator {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  roleCategory: 'Principal Investigator' | 'Co-Investigator' | 'Clinical Research Team';
  domainCategory: 'Clinical Research' | 'Technical Development' | 'Referral Coordination' | 'Field Implementation';
  designation: string;
  department: string;
  institution: string;
  institutionShort: string;
  email: string;
  expertise: string[];
  responsibilities: string[];
  note?: string;
}

export const INVESTIGATORS: Investigator[] = [
  {
    id: 'velprashanth',
    name: 'Dr. Velprashanth Venkatesan',
    shortName: 'Dr. Velprashanth V',
    initials: 'VV',
    roleCategory: 'Principal Investigator',
    domainCategory: 'Clinical Research',
    designation: 'Assistant Professor (Child & Adolescent Psychiatrist)',
    department: 'Department of Psychiatry',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    email: 'mr.velprashanth@gmail.com',
    expertise: [
      'Child & Adolescent Psychiatry',
      'School Mental Health',
      'Crisis Intervention Protocols',
      'Training: CIP Ranchi & PGIMER Chandigarh',
    ],
    responsibilities: [
      'Overall conceptualization, administration, and execution of the 36-month multi-phase trial.',
      'Primary Data Custodian overseeing ethics compliance, baseline Red Flag triage, and methodological fidelity.',
      'Leads Phase I Nominal Group Technique (NGT) expert consensus and coordinates participating institutions.',
      'First author of the foundational 2026 rural school experiential pilot study (Asian Journal of Psychiatry).',
    ],
    note: 'Fellow of Dr. Ramachandra N Moorthy Foundation, IPS, and IACAM (per ICMR proposal CV).',
  },
  {
    id: 'rajasundari',
    name: 'Mrs. Rajasundari Thangadurai',
    shortName: 'Mrs. Rajasundari T',
    initials: 'RT',
    roleCategory: 'Co-Investigator',
    domainCategory: 'Technical Development',
    designation: 'Assistant Professor',
    department: 'Department of AI & Machine Learning',
    institution: 'Manakula Vinayagar Institute of Technology',
    institutionShort: 'MIT',
    email: 'trajigopi@gmail.com',
    expertise: [
      'Tech Entrepreneurship & Tech Solutions',
      'Web Applications & Digital Architecture',
      'Low-Bandwidth Mobile Engineering',
    ],
    responsibilities: [
      'Leads in-silico software architecture, co-design, and development of the GARIMA platform at MIT.',
      'Engineers offline functionality, digital safeguards (Session Locks), and encrypted sync pipelines.',
      'Manages non-PHI backend application telemetry and staging servers strictly siloed from clinical data.',
      'Supports Phase II beta-testing (SUS) and maintains backend operations during Phase III.',
    ],
  },
  {
    id: 'ragul-ganesh',
    name: 'Dr. Ragul Ganesh',
    shortName: 'Dr. Ragul Ganesh',
    initials: 'RG',
    roleCategory: 'Co-Investigator',
    domainCategory: 'Referral Coordination',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    institution: 'Jawaharlal Institute of Postgraduate Medical Education & Research',
    institutionShort: 'JIPMER',
    email: 'ragulganesh.r@gmail.com',
    expertise: [
      'Child Psychiatry & Addiction',
      'mHealth & Digital Mental Health Interventions',
      'ICMR Multicentric Project Execution',
    ],
    responsibilities: [
      'Provides tertiary clinical care integration and apex referral node oversight at JIPMER Puducherry.',
      'Tracks real-world clinical footfall of high-risk Red Flag adolescents referred via the GARIMA pathway.',
      'Contributes protocol fidelity oversight drawing on experience managing ICMR-funded research.',
    ],
    note: 'Listed as "Dr. Ragul Ganesh" in official ICMR Investigator table (p. 25) and CV (p. 34); spelled "Dr. Rahul Ganesh" in narrative (p. 24).',
  },
  {
    id: 'vasanth',
    name: 'Dr. Vasanth Kulothungan',
    shortName: 'Dr. Vasanth K',
    initials: 'VK',
    roleCategory: 'Co-Investigator',
    domainCategory: 'Referral Coordination',
    designation: 'Medical Officer (Psychiatrist)',
    department: 'District Mental Health Programme (O/O Joint Director of Health Services)',
    institution: 'Government Villupuram Medical College',
    institutionShort: 'GVMC / DMHP Villupuram',
    email: 'vasanthpsychiatry@gmail.com',
    expertise: [
      'District Mental Health Programme (DMHP)',
      'Public Health Systems & RKSK Integration',
      'Adolescent Friendly Health Clinics (AFHCs)',
    ],
    responsibilities: [
      'Provides grassroots public health linkage to RKSK workers and Adolescent Friendly Health Clinics.',
      'Manages local Red Flag referrals directed to Villupuram DMHP outpatient psychiatric clinics.',
      'Oversees service navigation and clinical footfall metrics at the district level.',
    ],
  },
  {
    id: 'perarul',
    name: 'Dr. Perarul Sivakumar',
    shortName: 'Dr. Perarul S',
    initials: 'PS',
    roleCategory: 'Clinical Research Team',
    domainCategory: 'Field Implementation',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    email: 'perarulshiva@gmail.com',
    expertise: [
      'Psychiatry & School Field Research',
      'Experiential Facilitation (IACAM / Sumana Trust certified team)',
      'Psychometric Assessment Administration',
    ],
    responsibilities: [
      'Supports Phase I module validation and qualitative Focus Group Discussions (FGDs) with teachers.',
      'Assists technical team to keep digital modules aligned with experiential pedagogy principles.',
      'Trains project assistants and supports standardized longitudinal cohort tracking (RIBS, MAKS, CAMI, GHSQ).',
    ],
  },
  {
    id: 'barath',
    name: 'Dr. Barath Ramanathan',
    shortName: 'Dr. Barath R',
    initials: 'BR',
    roleCategory: 'Clinical Research Team',
    domainCategory: 'Field Implementation',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    email: 'drbarathramanathan@gmail.com',
    expertise: [
      'Psychiatry & Adolescent Outreach',
      'Experiential Facilitation (IACAM / Sumana Trust certified team)',
      'Longitudinal Cohort Data Management',
    ],
    responsibilities: [
      'Co-author on the foundational 2026 Asian Journal of Psychiatry quasi-experimental pilot study.',
      'Executes field implementation, teacher Train-the-Trainer support, and FGD moderation across phases.',
      'Assists with psychometric evaluations and longitudinal cohort data analysis.',
    ],
  },
  {
    id: 'souganya',
    name: 'Dr. Souganyadevi alias Mahalakshmi',
    shortName: 'Dr. Souganya V',
    initials: 'SV',
    roleCategory: 'Clinical Research Team',
    domainCategory: 'Field Implementation',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    email: 'souganya89@gmail.com',
    expertise: [
      'Psychiatry & Child/Adolescent Mental Health',
      'Experiential Facilitation (IACAM / Sumana Trust certified team)',
      'Qualitative & Psychometric Research',
    ],
    responsibilities: [
      'Participates in Phase I curriculum validation and qualitative educator discussions.',
      'Supports training of project assistants and alignment of digital experiences with classroom safety.',
      'Assists with standardized psychometric assessments and Phase III cohort monitoring.',
    ],
  },
];

export interface InstrumentInfo {
  code: string;
  fullName: string;
  category: 'Clinical Screening (Red Flag Triage)' | 'Primary Research Outcome' | 'Phase I/II Validation & QA';
  items: string;
  purpose: string;
  roleInGarima: string;
  timepoint: string;
  importantNote: string;
}

export const INSTRUMENTS: InstrumentInfo[] = [
  {
    code: 'PHQ-9',
    fullName: 'Patient Health Questionnaire – 9',
    category: 'Clinical Screening (Red Flag Triage)',
    items: '9 items',
    purpose: 'Screens frequency of depressive symptoms over the past two weeks.',
    roleInGarima: 'Baseline clinical triage screening; scores exceeding clinically approved cut-offs or self-harm indicator trigger the Red Flag referral pathway to DMHP or JIPMER.',
    timepoint: 'Baseline (Phase III) & Proxy Triage Mini-Form',
    importantNote: 'Screening tool only — does NOT constitute clinical diagnosis.',
  },
  {
    code: 'GAD-7',
    fullName: 'Generalized Anxiety Disorder – 7',
    category: 'Clinical Screening (Red Flag Triage)',
    items: '7 items',
    purpose: 'Screens generalized anxiety symptom severity over the past two weeks.',
    roleInGarima: 'Baseline clinical triage screening; combined with PHQ-9 and Y-PSC for immediate active referral of vulnerable adolescents.',
    timepoint: 'Baseline (Phase III) & Proxy Triage Mini-Form',
    importantNote: 'Screening tool only — requires clinician evaluation for diagnosis.',
  },
  {
    code: 'Y-PSC',
    fullName: 'Pediatric Symptom Checklist – Youth Report',
    category: 'Clinical Screening (Red Flag Triage)',
    items: '17 items (per ICMR proposal p. 11)',
    purpose: 'Adolescent self-report psychosocial screening tool identifying emotional and behavioral distress.',
    roleInGarima: 'Completes the baseline safety net alongside PHQ-9 and GAD-7 to capture broader adolescent psychosocial impairment.',
    timepoint: 'Baseline (Phase III)',
    importantNote: 'Screening trigger only; clinicians confirm clinical relevance during referral review.',
  },
  {
    code: 'RIBS',
    fullName: 'Reported and Intended Behaviour Scale',
    category: 'Primary Research Outcome',
    items: 'Standardized scale',
    purpose: 'Measures explicit stigma and behavioral intent to interact with, work with, or live near individuals with mental illness.',
    roleInGarima: 'Primary repeated-measures outcome analyzed via GEE / LMM across Baseline, 3-month, and 6-month follow-ups.',
    timepoint: 'Baseline · 3 Months · 6 Months',
    importantNote: 'Research measurement — never shown to teachers as an individual clinical label.',
  },
  {
    code: 'MAKS',
    fullName: 'Mental Health Knowledge Schedule',
    category: 'Primary Research Outcome',
    items: 'Standardized scale',
    purpose: 'Measures applied stigma-related mental health literacy and knowledge linked to attitudes.',
    roleInGarima: 'Evaluates whether teacher-delivered experiential role-play improves practical literacy alongside attitude change.',
    timepoint: 'Baseline · 3 Months · 6 Months',
    importantNote: 'Research measurement analyzed at cohort level (de-identified UIDs).',
  },
  {
    code: 'CAMI',
    fullName: 'Community Attitudes toward Mental Illness',
    category: 'Primary Research Outcome',
    items: 'Four ideological subscales',
    purpose: 'Evaluates authoritarianism, benevolence, social restrictiveness, and community mental health ideology.',
    roleInGarima: 'Captures nuanced community-rooted attitudinal dimensions over time and Gender × Time moderation.',
    timepoint: 'Baseline · 3 Months · 6 Months',
    importantNote: 'Research measurement; aggregated longitudinally via LMM/GEE.',
  },
  {
    code: 'GHSQ',
    fullName: 'General Help Seeking Questionnaire',
    category: 'Primary Research Outcome',
    items: 'Standardized intent scale',
    purpose: 'Quantifies behavioral intent to seek help from formal medical/psychiatric sources versus informal or no sources.',
    roleInGarima: 'Links attitudinal shifts to willingness to access formal care (DMHP, JIPMER, AFHCs).',
    timepoint: 'Baseline · 3 Months · 6 Months',
    importantNote: 'Intent measure complemented by anonymized referral navigation tracking.',
  },
  {
    code: 'I-CVI / S-CVI',
    fullName: 'Content Validity Index (via Blinded NGT)',
    category: 'Phase I/II Validation & QA',
    items: '4-point Likert relevance matrix',
    purpose: 'Quantifies expert consensus on cultural relevance, age-appropriateness, and psychological safety of each module item.',
    roleInGarima: 'Phase I safety firewall: items scoring I-CVI < 0.78 are revised or discarded prior to digitization.',
    timepoint: 'Phase I (Months 8–10)',
    importantNote: 'Conducted via blinded polling with 8–10 experts to avoid seniority bias.',
  },
  {
    code: 'SUS',
    fullName: 'System Usability Scale',
    category: 'Phase I/II Validation & QA',
    items: '10-item 5-point Likert (0–100)',
    purpose: 'Measures perceived usability, interface clarity, and user fatigue of the GARIMA prototype.',
    roleInGarima: 'Phase II gate with 20 adolescents + 10 teachers; mean score > 68 clears prototype for Phase III.',
    timepoint: 'Phase II (Months 19–21)',
    importantNote: 'Evaluated on standardized project-issued tablets to isolate software usability.',
  },
  {
    code: 'OSAR',
    fullName: 'Objective Structured Assessment Rubric',
    category: 'Phase I/II Validation & QA',
    items: '3-domain observational rubric',
    purpose: 'Assesses teacher readiness in portal navigation, role-play facilitation, and classroom distress management.',
    roleInGarima: 'Ensures 100% of pilot facilitators achieve a "Pass" rating during Train-the-Trainer workshops.',
    timepoint: 'Phase II (Months 22–24)',
    importantNote: 'Stored in restricted PI folder for educator professional privacy.',
  },
];

export interface InterventionModule {
  slug: string;
  order: number;
  title: string;
  duration: string;
  tagline: string;
  status: 'Proposed — Pending Phase I NGT/CVI Validation';
  objective: string;
  learningOutcome: string;
  teacherFacilitation: string[];
  studentParticipation: string[];
  inclusivityNotes: string[];
}

export const INTERVENTION_MODULES: InterventionModule[] = [
  {
    slug: 'the-label-game',
    order: 1,
    title: 'The Label Game',
    duration: 'Week 1 · 45 min (Value Education / PT period)',
    tagline: 'Recognizing how casual labels shape isolation, perception, and everyday stigma.',
    status: 'Proposed — Pending Phase I NGT/CVI Validation',
    objective:
      'Introduce adolescents to the emotional impact of social labeling and help participants differentiate a person’s identity from stigmatizing descriptions.',
    learningOutcome:
      'Students identify common everyday labels that discourage openness about distress and reflect on respectful, non-judgmental language.',
    teacherFacilitation: [
      'Complete preparatory walkthrough inside the GARIMA Teacher Portal before class.',
      'Establish safe classroom norms (respect, confidentiality within group discussion, right to pass).',
      'Guide structured post-activity debrief focusing on empathy rather than blaming or lecturing.',
      'Observe student comfort and consult the masked support pathway if distress arises.',
    ],
    studentParticipation: [
      'Participate in structured, age-appropriate group reflection activities guided by the teacher.',
      'Collaborate in Peer-Buddy pairs to engage with visual prompt cards.',
      'Share voluntary reflections without disclosing personal clinical histories.',
    ],
    inclusivityNotes: [
      'High-contrast localized Tamil visual narratives replace text-heavy cards.',
      'Peer-Buddy pairing supports slow learners and varied reading comprehension levels.',
      'Final classroom script is NOT published here; content must pass Phase I blinded NGT validation (I-CVI ≥ 0.78).',
    ],
  },
  {
    slug: 'walk-in-my-shoes',
    order: 2,
    title: 'Walk in My Shoes',
    duration: 'Week 2 · 45 min (Value Education / PT period)',
    tagline: 'Building empathy through safe, guided perspective-taking exercises.',
    status: 'Proposed — Pending Phase I NGT/CVI Validation',
    objective:
      'Operationalize the Empathy-Attitude-Action Theory of Change by inviting adolescents to consider everyday school and family stressors from another peer’s perspective.',
    learningOutcome:
      'Students practice active listening, perspective-taking, and recognizing emotional struggles that may not be visibly obvious.',
    teacherFacilitation: [
      'Follow app-guided session pacing and maintain the 45-minute classroom boundary.',
      'Ensure role-play framing stays emotionally safe and avoids distressing personal enactments.',
      'Encourage balanced participation across genders to examine safe-space engagement.',
      'Record module completion and attendance in the GARIMA Teacher Portal.',
    ],
    studentParticipation: [
      'Engage in teacher-moderated, fictionalized perspective-taking scenarios.',
      'Discuss supportive responses peers can offer when someone feels overwhelmed.',
      'Reflect on barriers that make adolescents hesitate before asking an adult for help.',
    ],
    inclusivityNotes: [
      'Illustrated comic-strip scenarios reduce literacy barriers.',
      'Non-clinical classroom exercise — teachers do not screen or interpret individual emotions clinically.',
      'All scenario scripts remain withheld until expert panel validation (I-CVI ≥ 0.78).',
    ],
  },
  {
    slug: 'myths-vs-facts',
    order: 3,
    title: 'Myths vs. Facts',
    duration: 'Week 3 · 45 min (Value Education / PT period)',
    tagline: 'Interactive clarification of common cultural misconceptions around mental health.',
    status: 'Proposed — Pending Phase I NGT/CVI Validation',
    objective:
      'Challenge persistent cultural myths about mental illness, treatment, and help-seeking using participatory discussion rather than passive slide lectures.',
    learningOutcome:
      'Students distinguish evidence-informed facts from common misconceptions and understand that mental health conditions are addressable through appropriate professional care.',
    teacherFacilitation: [
      'Guide participatory myth-checking discussion using the validated teacher manual.',
      'Avoid shaming existing cultural beliefs; model respectful inquiry anchored in RKSK principles.',
      'Connect factual clarity directly to local Adolescent Friendly Health Clinics (AFHCs) and DMHP.',
    ],
    studentParticipation: [
      'Collaborate in small teams to categorize common statements and explain their reasoning.',
      'Ask open questions about support resources and trusted care settings.',
      'Review localized visual takeaways designed for recall.',
    ],
    inclusivityNotes: [
      'Uses concise, plain-language Tamil visual prompts suitable for low-bandwidth devices.',
      'Peer-Buddy system ensures equitable participation for neurodivergent and slower learners.',
      'Exact item bank and phrasing await Phase I NGT validation and CVI approval.',
    ],
  },
  {
    slug: 'the-helping-hand',
    order: 4,
    title: 'The Helping Hand',
    duration: 'Week 4 · 45 min (Value Education / PT period)',
    tagline: 'Turning empathy into practical help-seeking and service navigation.',
    status: 'Proposed — Pending Phase I NGT/CVI Validation',
    objective:
      'Translate improved attitudes into concrete, stigma-free steps for supporting a peer and navigating formal mental health services.',
    learningOutcome:
      'Students identify trusted adults, understand how formal referral pathways work (DMHP, AFHC, tertiary clinics), and recognize when professional help is needed.',
    teacherFacilitation: [
      'Walk students through age-appropriate help-seeking options and the school-to-clinic support directory.',
      'Reinforce clear boundaries: peers listen and connect to trusted adults — peers do not diagnose or carry crises alone.',
      'Log Week 4 completion and verify follow-up readiness prior to the 3- and 6-month longitudinal waves.',
    ],
    studentParticipation: [
      'Map trusted school, family, and public health support contacts through structured activity.',
      'Practice respectful ways to encourage a peer to speak with a qualified adult or clinician.',
      'Review how to access the GARIMA Help/Referral directory safely.',
    ],
    inclusivityNotes: [
      'Integrates high-contrast visual referral pathway maps tailored for local districts (Puducherry, Villupuram, Cuddalore).',
      'Complements — never replaces — professional clinical triage or crisis response.',
      'Unvalidated role-play scripts are intentionally NOT published prior to Phase I clearance.',
    ],
  },
];

export interface InstitutionInfo {
  id: string;
  name: string;
  shortName: string;
  roleTitle: string;
  location: string;
  investigators: string[];
  facilities: string[];
  responsibilities: string[];
}

export const INSTITUTIONS: InstitutionInfo[] = [
  {
    id: 'smvmch',
    name: 'Sri Manakula Vinayagar Medical College & Hospital',
    shortName: 'SMVMCH',
    roleTitle: 'Host Institute & Central Coordinating Hub',
    location: 'Puducherry',
    investigators: [
      'Dr. Velprashanth Venkatesan (PI)',
      'Dr. Perarul Sivakumar',
      'Dr. Barath Ramanathan',
      'Dr. Souganyadevi alias Mahalakshmi',
    ],
    facilities: [
      'Department of Psychiatry Child & Adolescent Psychiatry OPD with sound-proofed interview rooms.',
      'Lockable physical cabinets for offline/analog consent and encrypted Master Key drives.',
      'Audio-visual seminar halls for NGT consensus and Train-the-Trainer workshops.',
      'Institutional access to statistical software (SPSS) for Phase II/III analysis.',
    ],
    responsibilities: [
      'Central trial coordination, ethics administration, and Data Custodianship.',
      'Qualitative FGDs, blinded NGT panel hosting, and curriculum validation.',
      'Teacher training, OSAR competency audits, and field implementation oversight.',
    ],
  },
  {
    id: 'mit',
    name: 'Manakula Vinayagar Institute of Technology',
    shortName: 'MIT',
    roleTitle: 'In-Silico Technology Development Hub',
    location: 'Puducherry (same campus as SMVMCH)',
    investigators: ['Mrs. Rajasundari Thangadurai (Co-PI, Tech Lead)'],
    facilities: [
      'AI & Machine Learning laboratories with high-performance computing workstations.',
      'UI/UX design workstations for accessible, low-bandwidth interface engineering.',
      'Localized staging servers isolated from sensitive clinical participant records.',
    ],
    responsibilities: [
      'Full-stack engineering of the GARIMA platform, offline PWA, and digital safeguards.',
      'Automated stress-testing of Session Locks and encrypted offline sync pipelines.',
      'Ongoing backend maintenance and non-PHI operational telemetry during pilot.',
    ],
  },
  {
    id: 'jipmer',
    name: 'Jawaharlal Institute of Postgraduate Medical Education & Research',
    shortName: 'JIPMER',
    roleTitle: 'Apex Tertiary Clinical Referral Node',
    location: 'Puducherry',
    investigators: ['Dr. Ragul Ganesh (Co-PI)'],
    facilities: [
      'Department of Psychiatry with specialized Child & Adolescent Psychiatry services.',
      'Established telepsychiatry infrastructure and electronic health registry.',
      'Dedicated ICMR extramural project coordination experience.',
    ],
    responsibilities: [
      'Receive, evaluate, and manage acute high-risk Red Flag referrals from pilot schools.',
      'Track tertiary clinical footfall and service navigation metrics.',
      'Provide methodological and phasic implementation fidelity oversight.',
    ],
  },
  {
    id: 'dmhp',
    name: 'District Mental Health Programme (DMHP), Government Villupuram Medical College',
    shortName: 'GVMC / DMHP Villupuram',
    roleTitle: 'Grassroots Public Health Referral Node',
    location: 'Villupuram, Tamil Nadu',
    investigators: ['Dr. Vasanth Kulothungan (Co-PI)'],
    facilities: [
      'District hospital psychiatric outpatient facilities.',
      'Established community outreach network and links to RKSK / Adolescent Friendly Health Clinics (AFHCs).',
      'Project data collection tablet allocated for referral interface handling.',
    ],
    responsibilities: [
      'Receive local district-level Red Flag referrals from participating schools.',
      'Bridge RKSK workers, AFHCs, and formal psychiatric care pathways.',
      'Monitor district-level referral footfall to inform state RKSK policy translation.',
    ],
  },
];

export const FOUR_SCHOOL_SAMPLING_MATRIX = [
  { sector: 'Government', setting: 'Rural', count: 1, rationale: 'Primary rural public-school delivery & RKSK baseline context.' },
  { sector: 'Government', setting: 'Urban', count: 1, rationale: 'Urban public-school comparison of teacher delivery & stigma.' },
  { sector: 'Private', setting: 'Rural', count: 1, rationale: 'Rural private-school infrastructure & acceptance variability.' },
  { sector: 'Private', setting: 'Urban', count: 1, rationale: 'Urban private-school comparative usability & follow-up fidelity.' },
];

export const AMA_REFERENCES = [
  '1. Gangadhar BN, Kumar CN, Sadh K, et al. Mental Health Programme in India: Has the tide really turned? Indian Journal of Medical Research. 2023;157(5):387. doi:10.4103/ijmr.IJMR_2217_20',
  '2. Murthy RS. National Mental Health Survey of India 2015–2016. Indian Journal of Psychiatry. 2017;59(1):21. doi:10.4103/psychiatry.IndianJPsychiatry_102_17',
  '3. Home | RKSK | Rashtriya Kishor Swasthya Karyakram. Accessed March 10, 2026. https://rksk.in/',
  '4. Shah T, Prajapati B, Shah V. Situational Analysis of Rashtriya Kishor Swasthya Karyakram at One of the Districts of Gujarat. Indian Journal of Community Medicine. 2022;47(4):543. doi:10.4103/ijcm.ijcm_18_22',
  '5. Kumar D. School mental health program in India: Need to shift from a piecemeal approach to a long-term comprehensive approach with strong intersectoral coordination. Indian Journal of Psychiatry. 2021;63(1):91-96.',
  '6. Bella-Awusah T, Adedokun B, Dogra N, Omigbodun O. The impact of a mental health teaching programme on rural and urban secondary school students’ perceptions of mental illness in southwest Nigeria. J Child Adolesc Ment Health. 2014;26(3):207-215.',
  '7. Patel V, Flisher AJ, Nikapota A, Malhotra S. Promoting child and adolescent mental health in low and middle income countries. J Child Psychol Psychiatry. 2007;49(3):313-334.',
  '8. Surendran Venkataraman SV, Rajkumar Patil RP, Sivaprakash Balasundaram SB. Stigma toward mental illness among higher secondary school teachers in Puducherry, South India. 2019.',
  '9. Datta Gupta N, Dubey A, Simonsen M. Rising school attendance in rural India: an evaluation of the effects of major educational reforms. Education Economics. 2018;26(2):109-128.',
  '10. Srikala B, Kishore KKV. Empowering adolescents with life skills education in schools – School mental health program: Does it work? Indian Journal of Psychiatry. 2010;52(4):344.',
  '11. Manjari A, Srivastava A. Teachers and schools as change agents in improving mental health among adolescents. Int J Indian Psychol. 2020;8(1).',
  '12. Yulinda, Hufad A, Permana ES, et al. Improving Adolescent Mental Health Through Experiential Learning During the COVID-19 Pandemic. Kesmas. 2023;18(sp1). doi:10.21109/kesmas.v18isp1.7064',
  '13. Hecht M, Kloß A, Bartsch A. Stopping the Stigma. How Empathy and Reflectiveness Can Help Reduce Mental Health Stigma. Media Psychology. 2022. doi:10.1080/15213269.2021.1963991',
  '14. Venkatesan V, Ramanathan B, Vijayan S, et al. Utilizing Short Experiential Teaching Methods for School Mental Health Awareness among Adolescents from Rural India – A Quasi Experimental Pilot Study. Asian Journal of Psychiatry. 2026;117:104872. doi:10.1016/j.ajp.2026.104872',
];
