// Authoritative Phase I (Year 1) Investigator & Staff Task Sheets
// Extracted verbatim/faithfully from: staff_details/PROJECT GARIMA COMPLETE MASTER & TASK SHEETS.pdf (Rev. 3)
// Excludes private DOB and internal salary/emolument figures.

export interface StaffTaskItem {
  id: string;
  horizon: 'Short-Term' | 'Long-Term';
  title: string;
  details: string;
  deadline: string;
  verificationProof: string;
}

export interface StaffProfileRecord {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  roleCategory: string;
  institution: string;
  institutionShort: string;
  designation: string;
  department: string;
  email?: string;
  about: string;
  jobRole: string;
  expertise: string[];
  responsibilities: string[];
  sheetLabel: string;
  reportingLine: string;
  accountabilityNote?: string;
  tasks: StaffTaskItem[];
}

export const STAFF_PROFILES: StaffProfileRecord[] = [
  {
    id: 'velprashanth',
    name: 'Dr. Velprashanth Venkatesan',
    shortName: 'Dr. Velprashanth V',
    initials: 'VV',
    roleCategory: 'Principal Investigator',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    designation: 'Assistant Professor (Child & Adolescent Psychiatrist)',
    department: 'Department of Psychiatry',
    email: 'mr.velprashanth@gmail.com',
    about:
      'Dr. Velprashanth Venkatesan is the Principal Investigator and lead Child & Adolescent Psychiatrist for Project GARIMA at SMVMCH. Trained at CIP Ranchi and PGIMER Chandigarh, he serves as Primary Data Custodian overseeing the 36-month multi-phase ICMR study and authored the foundational 2026 rural school experiential pilot study in the Asian Journal of Psychiatry.',
    jobRole: 'Principal Investigator — Overall Scientific, Clinical, Ethics & Consortium Lead (SMVMCH Lead Hub)',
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
      'Reviews monthly consortium scorecards, annual progress reports, and Year 1 ICMR closures.',
    ],
    sheetLabel: 'Individual Task Sheet 01 — Principal Investigator (SMVMCH Lead Hub)',
    reportingLine: 'Reports to ICMR Delivery Research Div. & SMVMCH Dean (Research) / Director',
    accountabilityNote:
      'February is the tightest bottleneck: CTRI + Protocol submission by Feb 27 and all FGDs finished before March school exams.',
    tasks: [
      {
        id: 'PI-S1',
        horizon: 'Short-Term',
        title: 'Staff Onboarding, Training Approval & Kickoff',
        details:
          'Finalize Appointment Order for Sri Bhavatharani H; approve her NPTEL BCBR (Jan) & Qualitative Research (Feb 16–20) training leave/enrollment; chair 4-center kickoff.',
        deadline: '14–18 Dec 2026',
        verificationProof: 'Signed Appointment Order & Training Approvals',
      },
      {
        id: 'PI-S2',
        horizon: 'Short-Term',
        title: 'Inter-Institutional Fund Release',
        details:
          'Ensure RTGS/transfer of Y1 sub-grants to MIT and JIPMER with formal MoU/Utilization terms and GFR undertakings.',
        deadline: '22 Dec 2026',
        verificationProof: 'Bank UTR Receipts & Signed Sub-Grant Letters',
      },
      {
        id: 'PI-S3',
        horizon: 'Short-Term',
        title: 'Procurement Sign-Off & Multi-Site Permissions',
        details:
          'Approve Dr. Perarul Shiva’s hardware quotes; secure SMVMCH IEC approval and Directorate of School Education / Villupuram CEO permissions for January school recruitment.',
        deadline: '18 Jan 2027',
        verificationProof: 'Purchase Orders, IEC Letter & School Access NOCs',
      },
      {
        id: 'PI-S4',
        horizon: 'Short-Term',
        title: 'Jan School Recruitment & NGT Invitations',
        details:
          'Lead/endorse recruitment of target schools for FGD participation post-permissions (Jan 18–31); dispatch NGT invitations to 8–10 experts early.',
        deadline: '31 Jan 2027',
        verificationProof: 'Signed School Participation Letters & NGT Invites',
      },
      {
        id: 'PI-S5',
        horizon: 'Short-Term',
        title: 'CTRI Registration & Study Protocol Submission',
        details:
          'Complete prospective CTRI registration (ctri.nic.in) and submit the Project GARIMA Study Protocol manuscript (with Dr. Barath) to IJPM before Feb 27 ends.',
        deadline: '27 Feb 2027',
        verificationProof: 'Active CTRI Number & IJPM Submission Receipt',
      },
      {
        id: 'PI-S6',
        horizon: 'Short-Term',
        title: 'Pre-Exam FGD Calibration & FRD/Triage Sign-Off',
        details:
          'Attend FGD #1 with Dr. Souganya before Feb 28 (ahead of March exams); approve Qualitative Report (Mar 31), MIT FRD v1.0 & JIPMER/DMHP Red Flag SOP.',
        deadline: '31 Mar 2027',
        verificationProof: 'Countersigned Qual. Report, FRD v1.0 & Triage SOP',
      },
      {
        id: 'PI-S7',
        horizon: 'Short-Term',
        title: 'Co-Design & Vetting of 4 Sessions (First Draft)',
        details:
          'Lead clinical co-design of the 4 teacher-led experiential sessions based strictly on FGD themes; approve complete First Draft (Intervention Dossier v0.9) by April end.',
        deadline: '30 Apr 2027',
        verificationProof: 'PI-Approved First Draft Dossier v0.9 (4 Sessions)',
      },
      {
        id: 'PI-L1',
        horizon: 'Long-Term',
        title: 'Chair Hybrid NGT Consensus & I-CVI Freeze',
        details:
          'Chair 8–10 expert Hybrid NGT Panel (late May/early Jun); verify I-CVI ≥ 0.78 calculations across Round-2 revisions and sign Curriculum Freeze v1.0.',
        deadline: '30 Jun 2027',
        verificationProof: 'NGT Minutes & Signed Curriculum Freeze v1.0',
      },
      {
        id: 'PI-L2',
        horizon: 'Long-Term',
        title: 'Simulated Classroom Video Shoot Direction',
        details:
          'Obtain SMVMCH College of Nursing Principal permission for volunteering nursing students; direct clinical fidelity of all 4 simulated sessions and approve final YouTube cuts.',
        deadline: '15 Aug 2027',
        verificationProof: 'Nursing College NOC & Approved 4 YouTube URLs',
      },
      {
        id: 'PI-L3',
        horizon: 'Long-Term',
        title: 'MIT Outsourcing, Video-Link & Prototype Gate',
        details:
          'Approve MIT vendor SLA (post-NGT freeze); audit YouTube video embedding in Teacher Portal, 45-min Session Locks & RBAC masked alerts before Phase II coding.',
        deadline: '30 Sep 2027',
        verificationProof: 'Joint PI–Co-PI Alpha Prototype & Video QA Sign-Off',
      },
      {
        id: 'PI-L4',
        horizon: 'Long-Term',
        title: 'Approve Sumana Trust Training & Phase I Papers',
        details:
          'Sponsor/approve PRS-I Sumana Trust Life Skills Training course for Phase II/III readiness; perform senior-author approval for Paper 1 (FGD) & Paper 2 (NGT).',
        deadline: '31 Oct 2027',
        verificationProof: 'Sumana Trust Cert & Journal Submission Receipts',
      },
      {
        id: 'PI-L5',
        horizon: 'Long-Term',
        title: 'Year 1 UC/SoE, Bharat Kosh & Y2 Demand',
        details:
          'Consolidate audited UCs/SoEs from SMVMCH, MIT & JIPMER; remit bank interest via Bharat Kosh; submit Year 1 Annual Progress Report & Y2 Demand to ICMR.',
        deadline: '15 Nov 2027',
        verificationProof: 'ICMR Portal Acknowledgment & Bharat Kosh Challan',
      },
    ],
  },
  {
    id: 'perarul',
    name: 'Dr. Perarul Sivakumar',
    shortName: 'Dr. Perarul S',
    initials: 'PS',
    roleCategory: 'Co-Investigator / Clinical Team',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    email: 'perarulshiva@gmail.com',
    about:
      'Dr. Perarul Sivakumar is a Co-Investigator at SMVMCH leading Phase I logistics, travel, procurement, consumables, and voucher compliance. He directly oversees operational execution and physical audit readiness for the SMVMCH Lead Hub.',
    jobRole: 'Co-PI — Logistics, Travel, Procurement & Consumables Lead (SMVMCH)',
    expertise: [
      'Psychiatry & School Field Research',
      'Experiential Facilitation (IACAM / Sumana Trust certified team)',
      'GFR Procurement & Audit Compliance',
    ],
    responsibilities: [
      'Manages GFR 2017 vendor empanelment, hardware procurement, consumables, and field travel logistics.',
      'Pre-audits monthly dual-copy billing vouchers, GST invoices, and attendance sheets.',
      'Coordinates Hybrid NGT event logistics, expert TA settlements, and simulated video shoot logistics.',
      'Supports experiential facilitation alignment and Year 1 physical asset audit.',
    ],
    sheetLabel: 'Individual Task Sheet 02 — Co-PI (Logistics, Travel & Consumables Lead)',
    reportingLine: 'Reports to PI (Dr. Velprashanth) | Coordinates with SMVMCH Accounts, MIT & DMHP',
    accountabilityNote:
      'Keep travel and catering/videography invoices strictly separated, verify GSTIN details, and close every imprest within 7 days.',
    tasks: [
      {
        id: 'PS-S1',
        horizon: 'Short-Term',
        title: 'Audit & Procurement Framework Setup',
        details:
          'Co-verify the 3-Binder Physical Audit System with PRS-I; establish GFR 2017 vendor empanelment (catering, cabs, printing, videography, stationery) with valid GSTINs.',
        deadline: '20 Dec 2026',
        verificationProof: 'Empaneled GST Vendor List & Audit Binders Ready',
      },
      {
        id: 'PS-S2',
        horizon: 'Short-Term',
        title: 'SMVMCH Hardware Procurement',
        details:
          'Lead GeM/3-quote procurement for 1 Laptop, 2 Digital Tabs, 2 Voice Recorders + Transcribing App, and 2× 1TB HDD; verify specifications on delivery.',
        deadline: '15 Jan 2027',
        verificationProof: 'Comparative Charts, GST Bills & Stock Reg. Entries',
      },
      {
        id: 'PS-S3',
        horizon: 'Short-Term',
        title: 'Jan School Recruitment Travel & Field Kits',
        details:
          'Coordinate field transport for January school recruitment visits; assemble Phase I consumables (bilingual PIS/ICF, FGD folders, stationery, backup batteries/SD cards).',
        deadline: '31 Jan 2027',
        verificationProof: 'Consumables Stock Register & Jan Travel Logs',
      },
      {
        id: 'PS-S4',
        horizon: 'Short-Term',
        title: 'Pre-Exam FGD Logistics (Strict Feb Cutoff)',
        details:
          'Execute zero-delay vehicle routing, school venue setup, odometer/TA logs, and GST refreshments for all 2–3 Teacher FGDs before Feb 28.',
        deadline: '01–28 Feb 2027',
        verificationProof: 'Zero-Delay FGD Execution + Signed Travel/TA Logs',
      },
      {
        id: 'PS-S5',
        horizon: 'Short-Term',
        title: 'Monthly Imprest & Dual-Copy Voucher Audit',
        details:
          'Pre-audit every SMVMCH Dual-Copy Billing Voucher, GST invoice, attendance sheet, and Travel vs. Contingency separation before PI & Accounts sign-off.',
        deadline: '26th Monthly',
        verificationProof: 'Zero-Objection Monthly Voucher Pack (GFR Compliant)',
      },
      {
        id: 'PS-L1',
        horizon: 'Long-Term',
        title: 'Hybrid NGT Event Logistics',
        details:
          'Execute end-to-end logistics for the 8–10 expert Hybrid NGT Panel at SMVMCH: conference hall, HD video-conferencing AV, GST catering, printed dossiers, and expert kits.',
        deadline: '05 Jun 2027',
        verificationProof: 'Executed NGT Event + Tally-Matched Catering Bills',
      },
      {
        id: 'PS-L2',
        horizon: 'Long-Term',
        title: 'External Expert TA & Honorarium Settlement',
        details:
          'Coordinate airport/inter-city cabs, signed Panelist TA Reimbursement Slips (Travel Head), and admissible sitting honoraria with zero inter-head mixing.',
        deadline: '12 Jun 2027',
        verificationProof: 'Settled NGT Vouchers Within 7-Day Window',
      },
      {
        id: 'PS-L3',
        horizon: 'Long-Term',
        title: 'Simulated Classroom Video Shoot Logistics',
        details:
          'Book SMVMCH classroom/seminar venue, coordinate volunteering SMVMCH nursing students’ schedules & refreshments, arrange GFR-compliant videography/audio gear & media consent files.',
        deadline: '15 Jul – 10 Aug 2027',
        verificationProof: 'Completed 4-Session Shoot + GST Bills & Consents',
      },
      {
        id: 'PS-L4',
        horizon: 'Long-Term',
        title: 'Sumana Trust Training & Print Logistics',
        details:
          'Coordinate administrative/travel logistics for PRS-I Sumana Trust Life Skills Training course; manage printing of validated facilitator guides & comics.',
        deadline: '15 Sep 2027',
        verificationProof: 'Training Travel/Reg. File & Printed Pilot Dossiers',
      },
      {
        id: 'PS-L5',
        horizon: 'Long-Term',
        title: 'Physical Asset Audit & Year 1 Financial Closure',
        details:
          'Conduct end-of-Year-1 physical audit of SMVMCH equipment; reconcile ledger against bank passbook and prepare SMVMCH SoE/UC & Bharat Kosh interest data.',
        deadline: '05 Nov 2027',
        verificationProof: 'Signed Asset Certificate & Reconciled Y1 Ledger',
      },
    ],
  },
  {
    id: 'souganya',
    name: 'Dr. Souganyadevi alias Mahalakshmi',
    shortName: 'Dr. Souganya V',
    initials: 'SV',
    roleCategory: 'Co-Investigator / Clinical Team',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    email: 'souganya89@gmail.com',
    about:
      'Dr. Souganyadevi (Dr. Souganya) leads Qualitative Research & Interviews for Project GARIMA at SMVMCH. She mentors PRS-I in qualitative rigor, leads Teacher FGDs, oversees thematic analysis, and translates teacher insights directly into the experiential intervention modules.',
    jobRole: 'Co-PI — Qualitative Research, FGDs & Co-Design Lead (SMVMCH)',
    expertise: [
      'Psychiatry & Child/Adolescent Mental Health',
      'Experiential Facilitation (IACAM / Sumana Trust certified team)',
      'Qualitative Research & Thematic Analysis',
    ],
    responsibilities: [
      'Develops bilingual FGD guides and leads pre-exam Teacher Focus Group Discussions (N = 16–20).',
      'Audits verbatim transcripts and leads dual-coded Braun & Clarke thematic analysis.',
      'Translates qualitative findings into the 4 experiential role-play modules and NGT revisions.',
      'Co-leads Paper 1 (Qualitative FGD Study) and contributes to Paper 2 (NGT Validation).',
    ],
    sheetLabel: 'Individual Task Sheet 03 — Co-PI (Qualitative Research & Interviews Lead)',
    reportingLine: 'Reports to PI (Dr. Velprashanth) | Co-leads Papers with Dr. Barath & PRS-I',
    accountabilityNote:
      'Because March is school exam season, completing all 2–3 Teacher FGDs by February 28 is non-negotiable.',
    tasks: [
      {
        id: 'SG-S1',
        horizon: 'Short-Term',
        title: 'Bilingual FGD Guide & Probes Development',
        details:
          'Co-develop semi-structured, bilingual (Tamil/English) Teacher FGD Moderator Guide probing classroom stigma, didactic barriers, slow-learner inclusion & referral fears.',
        deadline: '15 Jan 2027',
        verificationProof: 'Validated FGD Moderator Guide v1.0 (IEC Ready)',
      },
      {
        id: 'SG-S2',
        horizon: 'Short-Term',
        title: 'Sampling Matrix & Pre-FGD Calibration',
        details:
          'Verify purposive diversity of Jan-recruited schools (rural/urban, govt/private; N=16–20 teachers); run mock FGD calibration with PRS-I.',
        deadline: '15 Feb 2027',
        verificationProof: 'Approved Sampling Matrix & Mock FGD Sign-Off',
      },
      {
        id: 'SG-S3',
        horizon: 'Short-Term',
        title: 'Lead Pre-Exam Teacher FGDs (Hard Feb Cutoff)',
        details:
          'Lead/co-moderate all 2–3 Teacher FGDs before February 28 (ahead of March school exams); capture real-time non-verbal field notes and verify thematic saturation.',
        deadline: '01–28 Feb 2027',
        verificationProof: 'Completed FGD Field Notes & Saturation Sign-Off',
      },
      {
        id: 'SG-S4',
        horizon: 'Short-Term',
        title: '48-Hr Transcript Audit & Qualitative Analysis',
        details:
          'Audit ≥25% of PRS-I Tamil-to-English verbatim transcripts against audio; lead independent dual-coding and complete Braun & Clarke Thematic Findings Report in March.',
        deadline: '31 Mar 2027',
        verificationProof: 'Signed Transcript Audit & Final Thematic Report',
      },
      {
        id: 'SG-S5',
        horizon: 'Short-Term',
        title: 'FGD-Driven Co-Design of 4 Sessions (First Draft)',
        details:
          'Translate FGD teacher themes, stigma triggers & real-world quotes directly into the 4 experiential role-play modules & Peer-Buddy guides for the April 30 First Draft.',
        deadline: '30 Apr 2027',
        verificationProof: 'Theme-to-Module Traceability Matrix (Dossier v0.9)',
      },
      {
        id: 'SG-L1',
        horizon: 'Long-Term',
        title: 'Co-Facilitate Hybrid NGT Consensus Panel',
        details:
          'Moderate the structured Silent Generation & Round-Robin qualitative critique rounds during the 8–10 expert NGT session, preventing seniority dominance.',
        deadline: '05 Jun 2027',
        verificationProof: 'Structured NGT Qualitative Critique Summary',
      },
      {
        id: 'SG-L2',
        horizon: 'Long-Term',
        title: 'Qualitative Revision Synthesis (Post-NGT)',
        details:
          'Synthesize expert qualitative feedback for any module item scoring I-CVI < 0.78 and guide targeted script modifications before Round-2 re-polling.',
        deadline: '20 Jun 2027',
        verificationProof: 'NGT Qualitative Revision Log',
      },
      {
        id: 'SG-L3',
        horizon: 'Long-Term',
        title: 'Co-Facilitate Simulated Nursing-Student Sessions',
        details:
          'Act as qualitative/facilitation observer & co-facilitator during the 4 simulated classroom sessions with SMVMCH nursing volunteers to ensure authentic experiential pedagogy.',
        deadline: '10 Aug 2027',
        verificationProof: 'Simulated Session Pedagogical Fidelity Sign-Off',
      },
      {
        id: 'SG-L4',
        horizon: 'Long-Term',
        title: 'Lead Paper 1 — Qualitative Teacher FGD Study',
        details:
          'Co-lead drafting of the Methods & Results sections (with anonymized illustrative teacher quotes and COREQ compliance) for the Phase I Qualitative Paper.',
        deadline: '15 Sep 2027',
        verificationProof: 'Complete Qualitative Manuscript Draft v1.0',
      },
      {
        id: 'SG-L5',
        horizon: 'Long-Term',
        title: 'Co-Author Paper 2 — NGT Development Paper',
        details:
          'Contribute the qualitative consensus and iterative refinement methodology sections to the GARIMA Intervention Development & Validation Paper.',
        deadline: '20 Oct 2027',
        verificationProof: 'Reviewed Co-Author Manuscript Sections',
      },
    ],
  },
  {
    id: 'barath',
    name: 'Dr. Barath Ramanathan',
    shortName: 'Dr. Barath R',
    initials: 'BR',
    roleCategory: 'Co-Investigator / Clinical Team',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    email: 'drbarathramanathan@gmail.com',
    about:
      'Dr. Barath Ramanathan is a Co-Investigator leading Literature Review, Curriculum Rigor, Scientific QA, and Manuscripts at SMVMCH. Co-author of the foundational 2026 Asian Journal of Psychiatry pilot study, he ensures reporting guideline rigor (SPIRIT, COREQ, TIDieR) across protocol and validation outputs.',
    jobRole: 'Co-PI — Literature Review, Curriculum Rigor & Manuscript Lead (SMVMCH)',
    expertise: [
      'Psychiatry & Adolescent Outreach',
      'Scientific Protocol & Reporting Standards (SPIRIT / COREQ / TIDieR)',
      'Psychometric Scale Licensing & Validation',
    ],
    responsibilities: [
      'Compiles systematic literature/RKSK evidence matrix and verifies multi-site IEC/consent bundles.',
      'Finalizes CTRI dataset and IJPM Study Protocol submission alongside the PI.',
      'Audits psychometric scales, I-CVI statistical tables, and video shooting scripts.',
      'Leads assembly of Papers 1 & 2 and proofreading of the Year 1 ICMR Technical Progress Report.',
    ],
    sheetLabel: 'Individual Task Sheet 04 — Co-PI (Literature, Curriculum Rigor & Manuscript Lead)',
    reportingLine: 'Reports to PI (Dr. Velprashanth) | Syncs closely with Dr. Souganya, JIPMER & PRS-I',
    accountabilityNote:
      'Priority sprint: lock CTRI + IJPM Study Protocol submission before Feb 27, 2027, followed by the RKSK-benchmarked First Draft by April 30.',
    tasks: [
      {
        id: 'BH-S1',
        horizon: 'Short-Term',
        title: 'Literature Matrix & IEC Document QA',
        details:
          'Compile systematic literature/RKSK evidence matrix; perform line-by-line QA and citation verification of multi-site IEC protocols, Tamil/English PIS, and Educator Consent Forms.',
        deadline: '15 Jan 2027',
        verificationProof: 'Literature Library & QA-Signed IEC/Consent Bundle',
      },
      {
        id: 'BH-S2',
        horizon: 'Short-Term',
        title: 'CTRI Dataset & Study Protocol Finalization',
        details:
          'Verify all CTRI registry fields, resolve IJPM protocol placeholders (cut-offs, refs, SPIRIT 2025/TIDieR/COREQ checklists), and finalize submission bundle before Feb 27.',
        deadline: '27 Feb 2027',
        verificationProof: 'CTRI Submission Proof & IJPM Protocol Submitted',
      },
      {
        id: 'BH-S3',
        horizon: 'Short-Term',
        title: 'Psychometric & Scale Licensing Audit',
        details:
          'Coordinate with Dr. Ragul Ganesh (JIPMER) to verify Tamil validations, exact cut-offs & permissions for PHQ-9, GAD-7, Y-PSC-17, RIBS, MAKS, CAMI & GHSQ.',
        deadline: '20 Mar 2027',
        verificationProof: 'Verified Psychometric Evidence & Citation Dossier',
      },
      {
        id: 'BH-S4',
        horizon: 'Short-Term',
        title: 'Co-Design & QA of 4-Session Draft',
        details:
          'Partner with PI, Dr. Souganya & PRS-I post-FGD analysis to structure, edit & benchmark the 4 teacher-led experiential sessions (First Draft v0.9) against RKSK guides.',
        deadline: '30 Apr 2027',
        verificationProof: 'Publication-Grade First Draft Dossier v0.9',
      },
      {
        id: 'BH-L1',
        horizon: 'Long-Term',
        title: 'I-CVI Statistical Tables & Methodological Audit',
        details:
          'Double-check I-CVI & S-CVI/Ave calculations across NGT rounds; verify 100% adherence to ≥0.78 benchmark and format validation tables for publication.',
        deadline: '30 Jun 2027',
        verificationProof: 'Verified I-CVI / S-CVI Statistical Tables',
      },
      {
        id: 'BH-L2',
        horizon: 'Long-Term',
        title: 'Script Continuity QA for Simulated Video Shoot',
        details:
          'Review final shooting scripts and facilitator cue cards for the 4 simulated SMVMCH nursing-student sessions to ensure 100% fidelity to the NGT-validated curriculum.',
        deadline: '20 Jul 2027',
        verificationProof: 'QA-Approved Video Shooting Scripts (4 Modules)',
      },
      {
        id: 'BH-L3',
        horizon: 'Long-Term',
        title: 'Reporting Guideline Compliance (COREQ / TIDieR)',
        details:
          'Complete and verify the 32-item COREQ checklist (Paper 1) and TIDieR checklist (Paper 2) and handle any IJPM peer-review revisions for the Study Protocol paper.',
        deadline: '31 Aug 2027',
        verificationProof: 'Completed Checklists & Protocol Revision Response',
      },
      {
        id: 'BH-L4',
        horizon: 'Long-Term',
        title: 'Lead Manuscript Assembly (Papers 1 & 2)',
        details:
          'Integrate qualitative findings, JIPMER clinical triage architecture & MIT digital safeguards into two meticulously referenced manuscripts.',
        deadline: '15 Oct 2027',
        verificationProof: 'Submission-Ready Manuscripts (Paper 1 & Paper 2)',
      },
      {
        id: 'BH-L5',
        horizon: 'Long-Term',
        title: 'Journal Submission & Year 1 ICMR Technical Report',
        details:
          'Format cover letters, mandatory ICMR Grant Acknowledgment (EMTR/SG-DL/2026/07-03113), and final proofread of Year 1 ICMR Annual Technical Progress Report.',
        deadline: '10 Nov 2027',
        verificationProof: 'Journal Submission Proofs & Proofread Y1 Report',
      },
    ],
  },
  {
    id: 'rajasundari',
    name: 'Mrs. Rajasundari Thangadurai',
    shortName: 'Mrs. Rajasundari T',
    initials: 'RT',
    roleCategory: 'Co-Investigator',
    institution: 'Manakula Vinayagar Institute of Technology',
    institutionShort: 'MIT',
    designation: 'Assistant Professor',
    department: 'Department of AI & Machine Learning',
    email: 'trajigopi@gmail.com',
    about:
      'Mrs. Rajasundari Thangadurai is the Technology Lead Co-Investigator at MIT Puducherry. She oversees software architecture, offline-first PWA design, encrypted storage, vendor RFP governance, and strict technical isolation of clinical data.',
    jobRole: 'Co-PI — Technology Lead & In-Silico Engineering Hub (MIT Puducherry)',
    expertise: [
      'Tech Entrepreneurship & Digital Solutions',
      'Web Applications & Digital Architecture',
      'Low-Bandwidth Offline-First Mobile Engineering',
    ],
    responsibilities: [
      'Supervises PTS-II in software architecture, FRD/ERD blueprints, and AES-256-GCM security engineering.',
      'Manages MIT hardware procurement, vendor RFP evaluation, and post-NGT contract award.',
      'Audits YouTube demo video embedding, 45-min Session Locks, and RBAC masking.',
      'Submits MIT audited Year 1 Utilization Certificate (UC) and Statement of Expenditure (SoE).',
    ],
    sheetLabel: 'Individual Task Sheet 05 — Co-PI (Technology Lead, MIT Puducherry Tech Hub)',
    reportingLine: 'Coordinates directly with PI (Dr. Velprashanth) & MIT Accounts/Principal',
    accountabilityNote:
      'No production app coding starts before June 30 NGT Curriculum Freeze v1.0. Verify low-bandwidth YouTube demo video playback on tablets.',
    tasks: [
      {
        id: 'MIT-S1',
        horizon: 'Short-Term',
        title: 'PTS-II Onboarding & Workstation',
        details:
          'Complete onboarding of Mr. Keerthik Varman S; collect joining report & undertaking; assign lab desk and MIT institutional ID/repo access.',
        deadline: '15–18 Dec 2026',
        verificationProof: 'Signed MIT Joining Report & Lab Allocation',
      },
      {
        id: 'MIT-S2',
        horizon: 'Short-Term',
        title: 'MIT Dedicated Bank Account & Ledger',
        details:
          'Confirm receipt of MIT sub-grant in dedicated project account; initialize MIT_TechHub tab in GARIMA Excel Expense Tracker.',
        deadline: '28 Dec 2026',
        verificationProof: 'MIT Bank Credit Advice & Ledger Screenshot',
      },
      {
        id: 'MIT-S3',
        horizon: 'Short-Term',
        title: 'MIT Hardware Procurement',
        details:
          'Procure 1 High-Spec Developer Laptop and 1 Data Collection Digital Tab strictly via GeM/GFR quotes.',
        deadline: '15 Jan 2027',
        verificationProof: 'GST Invoices & MIT Stock Register Entry',
      },
      {
        id: 'MIT-S4',
        horizon: 'Short-Term',
        title: 'Architecture & Security Spec Review',
        details:
          'Supervise PTS-II in drafting the FRD: offline-first PWA architecture, AES-256 local caching, RBAC schema & YouTube video-link slot design.',
        deadline: '28 Feb 2027',
        verificationProof: 'Draft FRD & Security Architecture Blueprint',
      },
      {
        id: 'MIT-S5',
        horizon: 'Short-Term',
        title: 'Outsourcing Vendor RFP / Tenders',
        details:
          'Draft GFR-compliant Scope of Work (SoW) and float quotations/RFP for App Architecture Outsourcing.',
        deadline: '31 Mar 2027',
        verificationProof: 'Comparative Quotation Chart (Min 3 Vendors)',
      },
      {
        id: 'MIT-S6',
        horizon: 'Short-Term',
        title: 'AI, Safeguards & Video-Embed Feasibility Audit',
        details:
          'Validate technical specs for 45-min hard-coded Session Locks, 10-min assessment timers, offline sync & low-bandwidth YouTube video link streaming with PI.',
        deadline: '30 Apr 2027',
        verificationProof: 'Signed Technical Feasibility Checklist',
      },
      {
        id: 'MIT-L1',
        horizon: 'Long-Term',
        title: 'NGT Expert Panel Participation (UI/UX)',
        details:
          'Attend Hybrid NGT Consensus at SMVMCH to evaluate cognitive load, bilingual comic rendering, and gamification usability alongside clinical experts.',
        deadline: '05 Jun 2027',
        verificationProof: 'NGT Attendance & UI/UX Technical Critique',
      },
      {
        id: 'MIT-L2',
        horizon: 'Long-Term',
        title: 'Vendor Contract Award (Post-NGT Freeze)',
        details:
          'Award App Architecture Outsourcing contract ONLY after PI issues Curriculum Freeze v1.0 (Jun 30); tie vendor payouts strictly to milestone deliveries.',
        deadline: '15 Jul 2027',
        verificationProof: 'Signed Vendor SLA & Milestone Payment Schedule',
      },
      {
        id: 'MIT-L3',
        horizon: 'Long-Term',
        title: 'YouTube Demo Video Linking & Figma Audit',
        details:
          'Supervise PTS-II in embedding SMVMCH’s 4 verified YouTube simulated-session URLs into the Teacher Portal modules and verifying clickable Figma wireframes + RBAC masking.',
        deadline: '31 Aug 2027',
        verificationProof: 'Verified Video-Linked Prototype & RBAC Report',
      },
      {
        id: 'MIT-L4',
        horizon: 'Long-Term',
        title: 'Software Dev Milestone Closure',
        details:
          'Audit Phase I code repository, offline AES-256 encryption proof-of-concept, Session Locks & API documentation.',
        deadline: '15 Oct 2027',
        verificationProof: 'GitHub Tag v0.1-Alpha & Technical Audit Sign-off',
      },
      {
        id: 'MIT-L5',
        horizon: 'Long-Term',
        title: 'MIT Year 1 UC/SoE & Interest Remittance',
        details:
          'Submit MIT audited Statement of Expenditure (SoE), Utilization Certificate (UC), and bank interest details to SMVMCH PI for ICMR consolidation.',
        deadline: '05 Nov 2027',
        verificationProof: 'Signed MIT UC/SoE (CA/Finance Officer Verified)',
      },
    ],
  },
  {
    id: 'ragul-ganesh',
    name: 'Dr. Ragul Ganesh',
    shortName: 'Dr. Ragul Ganesh',
    initials: 'RG',
    roleCategory: 'Co-Investigator',
    institution: 'Jawaharlal Institute of Postgraduate Medical Education & Research',
    institutionShort: 'JIPMER',
    designation: 'Assistant Professor',
    department: 'Department of Psychiatry',
    email: 'ragulganesh.r@gmail.com',
    about:
      'Dr. Ragul Ganesh leads the JIPMER Puducherry Apex Clinical Referral Node for Project GARIMA. Bringing expertise in child psychiatry, addiction, mHealth, and ICMR multicentric research, he governs clinical safety audits and tertiary Red Flag referral pathways.',
    jobRole: 'Co-PI — Apex Clinical Referral Lead (JIPMER Puducherry)',
    expertise: [
      'Child Psychiatry & Addiction',
      'mHealth & Digital Mental Health Interventions',
      'ICMR Multicentric Project Execution',
    ],
    responsibilities: [
      'Leads JIPMER PTS-III recruitment, JIPMER IEC clearance, and digital tablet procurement.',
      'Locks numerical Red Flag cut-offs (PHQ-9, GAD-7, Y-PSC-17) and 24–72 hr tertiary escalation SOP.',
      'Performs clinical safety audits on the 4 draft modules and simulated classroom videos.',
      'Validates clinician dashboard UAT and submits JIPMER Year 1 UC/SoE.',
    ],
    sheetLabel: 'Individual Task Sheet 06 — Co-PI (Apex Clinical Referral Lead, JIPMER)',
    reportingLine: 'Coordinates directly with PI (Dr. Velprashanth) & JIPMER Research Cell',
    accountabilityNote:
      'Urgent Q1 priorities: complete PTS-III recruitment by Jan 31 and confirm numerical Red Flag cut-offs before the Feb 27 CTRI/Protocol submission.',
    tasks: [
      {
        id: 'JIP-S1',
        horizon: 'Short-Term',
        title: 'JIPMER PTS-III Recruitment Initiation',
        details:
          'Release JIPMER Walk-In / Notification for Project Technical Support – III (1 Post) per ICMR OM norms.',
        deadline: '22 Dec 2026',
        verificationProof: 'Published JIPMER Recruitment Notification',
      },
      {
        id: 'JIP-S2',
        horizon: 'Short-Term',
        title: 'PTS-III Onboarding, IEC & Equipment',
        details:
          'Onboard JIPMER PTS-III, finalize JIPMER IEC clearance, and procure 2 Data Collection Digital Tabs via GeM/JIPMER norms.',
        deadline: '31 Jan 2027',
        verificationProof: 'Joining Report, JIPMER IEC & Tablet Invoices',
      },
      {
        id: 'JIP-S3',
        horizon: 'Short-Term',
        title: 'Protocol Co-Author Review (Before Feb 27)',
        details:
          'Sign off clinical triage, referral architecture & psychometric sections of the IJPM Study Protocol and CTRI entry ahead of the Feb 27 deadline.',
        deadline: '20 Feb 2027',
        verificationProof: 'Signed Protocol Co-Author Approval',
      },
      {
        id: 'JIP-S4',
        horizon: 'Short-Term',
        title: 'Clinical Triage Red Flag SOP & Scales',
        details:
          'Lock exact numerical cut-offs (PHQ-9, GAD-7, Y-PSC-17), 24–72 hr tertiary escalation SOP into JIPMER Child Psychiatry OPD, and verify Tamil scales.',
        deadline: '31 Mar 2027',
        verificationProof: 'Signed Clinical Red Flag SOP v1.0 & Scale Dossier',
      },
      {
        id: 'JIP-S5',
        horizon: 'Short-Term',
        title: 'Clinical Safety Audit of 4-Session First Draft',
        details:
          'Audit the April 30 First Draft of all 4 GARIMA modules before NGT dispatch to eliminate self-harm contagion triggers and ensure adolescent psychological safety.',
        deadline: '05 May 2027',
        verificationProof: 'Annotated Clinical Safety Review Memo',
      },
      {
        id: 'JIP-L1',
        horizon: 'Long-Term',
        title: 'NGT Expert Panel Co-Facilitation',
        details:
          'Participate in Hybrid NGT at SMVMCH; nominate 2–3 senior Child Psychiatrists/Clinical Psychologists for the validation panel.',
        deadline: '05 Jun 2027',
        verificationProof: 'NGT Polling Participation & Expert Nominations',
      },
      {
        id: 'JIP-L2',
        horizon: 'Long-Term',
        title: 'Review Simulated Session Videos (Clinical Safety)',
        details:
          'Review SMVMCH’s 4 recorded simulated classroom videos before final YouTube publication to confirm clinically safe handling of adolescent distress scenarios.',
        deadline: '15 Aug 2027',
        verificationProof: 'Clinical Safety Sign-Off on 4 Demo Videos',
      },
      {
        id: 'JIP-L3',
        horizon: 'Long-Term',
        title: 'RBAC Clinician Dashboard Verification',
        details:
          'Test MIT’s clinician-view alert interface to confirm JIPMER psychiatrists receive decrypted, item-level Red Flag scores with zero latency.',
        deadline: '30 Sep 2027',
        verificationProof: 'Signed Clinician UAT Sign-Off Sheet',
      },
      {
        id: 'JIP-L4',
        horizon: 'Long-Term',
        title: 'Phase I Manuscript Co-Authorship',
        details:
          'Contribute clinical safety, referral architecture, and psychometric methodology sections to the Phase I papers.',
        deadline: '25 Oct 2027',
        verificationProof: 'Reviewed Manuscript Sections',
      },
      {
        id: 'JIP-L5',
        horizon: 'Long-Term',
        title: 'JIPMER Year 1 UC/SoE Submission',
        details:
          'Submit JIPMER audited Statement of Expenditure (SoE), Utilization Certificate (UC), and unspent balance/interest statement to SMVMCH PI.',
        deadline: '05 Nov 2027',
        verificationProof: 'Signed JIPMER UC/SoE (Accounts Verified)',
      },
    ],
  },
  {
    id: 'vasanth',
    name: 'Dr. Vasanth Kulothungan',
    shortName: 'Dr. Vasanth K',
    initials: 'VK',
    roleCategory: 'Co-Investigator',
    institution: 'Government Villupuram Medical College / DMHP Villupuram',
    institutionShort: 'GVMC / DMHP',
    designation: 'Medical Officer (Psychiatrist)',
    department: 'District Mental Health Programme (O/O Joint Director of Health Services)',
    email: 'vasanthpsychiatry@gmail.com',
    about:
      'Dr. Vasanth Kulothungan leads the DMHP Villupuram public health linkage for Project GARIMA, aligning rural government school access, RKSK school coordinators, Adolescent Friendly Health Clinics (AFHCs), and district outpatient psychiatric referrals.',
    jobRole: 'Co-PI / DMHP Nodal Psychiatrist — District Public Health & Referral Linkage',
    expertise: [
      'District Mental Health Programme (DMHP)',
      'Public Health Systems & RKSK Integration',
      'Adolescent Friendly Health Clinics (AFHCs)',
    ],
    responsibilities: [
      'Facilitates district education officer and RKSK school introductions for FGD recruitment.',
      'Co-signs the DMHP–SMVMCH–JIPMER Red Flag District Referral SOP/MoU.',
      'Advises the Hybrid NGT panel on Tamil Nadu rural cultural appropriateness and RKSK alignment.',
    ],
    sheetLabel: 'Individual Task Sheet 07 — DMHP Villupuram Partner Scope',
    reportingLine: 'District Public Health Linkage & Referral Alignment with PI',
    tasks: [
      {
        id: 'GOV-S2',
        horizon: 'Short-Term',
        title: 'District School Access for Jan Recruitment (DMHP)',
        details:
          'Facilitate introductions with Villupuram/Cuddalore District Education Officers and RKSK school coordinators in January so schools are recruited for Feb FGDs.',
        deadline: '25 Jan 2027',
        verificationProof: 'Confirmed List of Rural Govt. Schools & Teachers',
      },
      {
        id: 'GOV-S4',
        horizon: 'Short-Term',
        title: 'DMHP Referral Desk Alignment',
        details:
          'Co-sign the Red Flag District Referral SOP defining how rural school alerts route to Villupuram DMHP OPD & Adolescent Friendly Health Clinics (AFHCs).',
        deadline: '31 Mar 2027',
        verificationProof: 'Signed DMHP-SMVMCH-JIPMER Referral MoU/SOP',
      },
      {
        id: 'GOV-L1',
        horizon: 'Long-Term',
        title: 'NGT Panel Participation & Cultural Vetting',
        details:
          'Serve on or advise the Hybrid NGT Consensus Panel to ensure modules align with Tamil Nadu/Puducherry RKSK norms and rural cultural realities.',
        deadline: '05 Jun 2027',
        verificationProof: 'NGT Rating Matrix & Cultural Appropriateness Sign-Off',
      },
    ],
  },
  {
    id: 's-arun',
    name: 'Dr. S. Arun',
    shortName: 'Dr. S. Arun',
    initials: 'SA',
    roleCategory: 'Institutional Oversight',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    designation: 'Head of Department (Psychiatry)',
    department: 'Department of Psychiatry',
    about:
      'Dr. S. Arun provides departmental and institutional oversight as HOD of Psychiatry at SMVMCH, enabling dedicated workspace, audit infrastructure, inter-college coordination, and institutional endorsement of financial and technical reports.',
    jobRole: 'HOD Oversight — Departmental Infrastructure, Governance & Countersignature (SMVMCH)',
    expertise: [
      'Psychiatry Department Leadership',
      'Academic Governance & Research Oversight',
      'Institutional Ethics & Audit Endorsement',
    ],
    responsibilities: [
      'Allocates workspace, locked 3-Binder audit cabinet, and seminar/NGT hall access.',
      'Countersigns monthly staff attendance, training leaves, vouchers, and Stock Register entries.',
      'Endorses inter-college request for SMVMCH College of Nursing student volunteers.',
      'Countersigns Year 1 Annual Technical Progress Report and consolidated SMVMCH SoE/UC.',
    ],
    sheetLabel: 'Individual Task Sheet 07 — SMVMCH HOD Oversight Scope',
    reportingLine: 'Institutional Oversight & Endorsement with PI & Dean (Research)',
    tasks: [
      {
        id: 'GOV-S1',
        horizon: 'Short-Term',
        title: 'SMVMCH Departmental Infrastructure',
        details:
          'Allocate dedicated desk, locked audit cabinet (3-Binder System), and interview/NGT/video-shoot hall access in Dept. of Psychiatry for PRS-I & team.',
        deadline: '18 Dec 2026',
        verificationProof: 'Workspace & Audit Cabinet Handover',
      },
      {
        id: 'GOV-S3',
        horizon: 'Short-Term',
        title: 'Monthly Financial & Attendance Endorsement',
        details:
          'Countersign monthly staff attendance, training leaves (BCBR, Qual. Research, Sumana Trust), imprest settlements, and Stock Register entries.',
        deadline: '28th Monthly',
        verificationProof: 'Countersigned Vouchers & Attendance Sheets',
      },
      {
        id: 'GOV-L2',
        horizon: 'Long-Term',
        title: 'SMVMCH Nursing College Facilitation',
        details:
          'Endorse inter-college request to SMVMCH College of Nursing for volunteering nursing students to participate in the 4 simulated classroom video recordings.',
        deadline: '10 Jul 2027',
        verificationProof: 'Endorsed Inter-Institutional Volunteer Request',
      },
      {
        id: 'GOV-L3',
        horizon: 'Long-Term',
        title: 'Year 1 Institutional Audit Countersignature',
        details:
          'Countersign Year 1 Annual Technical Progress Report and consolidated SMVMCH SoE/UC before submission to Dean (Research) & ICMR.',
        deadline: '10 Nov 2027',
        verificationProof: 'Countersigned Year 1 ICMR Submission Packet',
      },
    ],
  },
  {
    id: 'sri-bhavatharani',
    name: 'Ms. Sri Bhavatharani H',
    shortName: 'Sri Bhavatharani H',
    initials: 'SB',
    roleCategory: 'Project Staff (PRS-I)',
    institution: 'Sri Manakula Vinayagar Medical College & Hospital',
    institutionShort: 'SMVMCH',
    designation: 'Project Research Scientist – I (Non-Medical)',
    department: 'Department of Psychiatry',
    about:
      'Ms. Sri Bhavatharani H joined Project GARIMA on 14 December 2026 as Project Research Scientist – I (Non-Medical) at SMVMCH. She serves as day-to-day operational custodian coordinating qualitative fieldwork, transcripts, module drafts, NGT logistics, bilingual QA, and audit folders.',
    jobRole: 'Project Research Scientist – I (NM) — Day-to-Day Operational & Field Custodian (SMVMCH)',
    expertise: [
      'Research Operations & Audit Filing',
      'Qualitative Fieldwork & Transcription',
      'Curriculum Coordination & Bilingual QA',
    ],
    responsibilities: [
      'Maintains 3-Binder Physical Audit System, Excel ledger, IEC bundles, and bilingual PIS/ICF.',
      'Completes NPTEL BCBR, Qualitative Research Training, and Sumana Trust Life Skills Training.',
      'Co-moderates Teacher FGDs, produces 48-hr verbatim transcripts, and executes primary qualitative coding.',
      'Coordinates NGT polling, nursing-student video shoots, YouTube uploads, and Year 1 audit folders.',
    ],
    sheetLabel: 'Individual Task Sheet 08 — Project Research Scientist – I (SMVMCH)',
    reportingLine: 'Daily to PI | Functional: Logistics (Dr. Perarul), FGDs (Dr. Souganya), Lit/Papers (Dr. Barath)',
    accountabilityNote:
      'Protect the 48-hour transcription rule and the April 30 First Draft deadline alongside scheduled trainings.',
    tasks: [
      {
        id: 'PRS-S1',
        horizon: 'Short-Term',
        title: 'Onboarding, Audit Setup & IEC/FGD Guide Prep',
        details:
          'Complete HR/joining file; set up 3-Binder Audit System & Excel ledger with Dr. Perarul Shiva; prepare IEC bundles, bilingual PIS/ICF & draft FGD Guide.',
        deadline: '14–31 Dec 2026',
        verificationProof: 'HR File, 3 Binders, IEC Bundle & Draft FGD Guide',
      },
      {
        id: 'PRS-S2',
        horizon: 'Short-Term',
        title: 'NPTEL BCBR Training & Jan School Recruitment',
        details:
          'Undergo NPTEL BCBR training throughout January; collect hardware quotes & log stock; visit & recruit participating schools for Feb FGDs (N=16–20 teachers).',
        deadline: '01–31 Jan 2027',
        verificationProof: 'BCBR Enrollment/Progress + Confirmed School Roster',
      },
      {
        id: 'PRS-S3',
        horizon: 'Short-Term',
        title: 'Qualitative Research Training & CTRI/Protocol Support',
        details:
          'Attend 5-day Qualitative Research Training (Feb 16–20); assist PI & Dr. Barath with CTRI data entry & IJPM Study Protocol checklists prior to Feb 27.',
        deadline: '16–27 Feb 2027',
        verificationProof: 'Qual. Training Certificate & Protocol Checklist Support',
      },
      {
        id: 'PRS-S4',
        horizon: 'Short-Term',
        title: 'Pre-Exam Teacher FGDs & 48-Hr Transcripts',
        details:
          'Co-moderate all 2–3 Teacher FGDs before Feb 28; back up dual audio to encrypted 1TB HDDs; complete 100% verbatim Tamil-to-English transcripts within 48 hrs.',
        deadline: '01–28 Feb 2027',
        verificationProof: '100% Verbatim Transcripts (Zero >48-Hr Lag)',
      },
      {
        id: 'PRS-S5',
        horizon: 'Short-Term',
        title: 'Qualitative Analysis & Thematic Findings Report',
        details:
          'Execute primary qualitative dual-coding under Dr. Souganya’s supervision during March; compile Phase I Qualitative Thematic Findings Report for team & MIT.',
        deadline: '31 Mar 2027',
        verificationProof: 'Qualitative Coding File & Thematic Report',
      },
      {
        id: 'PRS-S6',
        horizon: 'Short-Term',
        title: 'Co-Design 4 Experiential Sessions (First Draft)',
        details:
          'Draft scripts, facilitator manuals, Peer-Buddy adaptations & bilingual Tamil/English comic storyboards for all 4 sessions (First Draft v0.9).',
        deadline: '30 Apr 2027',
        verificationProof: 'Complete First Draft Intervention Dossier v0.9',
      },
      {
        id: 'PRS-L1',
        horizon: 'Long-Term',
        title: 'NGT Dossier Dispatch, Polling & I-CVI Freeze',
        details:
          'Dispatch Draft v0.9 + RKSK guide to 8–10 experts; coordinate NGT logistics/polling (Jun 5); compute I-CVI & complete Round-2 revisions until 100% ≥ 0.78.',
        deadline: '30 Jun 2027',
        verificationProof: 'I-CVI Statistical Matrix (100% Items ≥ 0.78)',
      },
      {
        id: 'PRS-L2',
        horizon: 'Long-Term',
        title: 'Simulated Nursing-Student Sessions & YouTube Upload',
        details:
          'Coordinate volunteering SMVMCH nursing students & project team; collect media consents; coordinate shooting of 4 sessions, upload to YouTube & share URLs with MIT.',
        deadline: '15 Aug 2027',
        verificationProof: 'Signed Media Consents + 4 Live YouTube Demo URLs',
      },
      {
        id: 'PRS-L3',
        horizon: 'Long-Term',
        title: 'MIT Content Handover & Bilingual App QA',
        details:
          'Hand over locked Tamil/English text, psychometric scales & YouTube URLs to MIT; perform line-by-line bilingual & video-link QA on Figma screens & PWA.',
        deadline: '15 Sep 2027',
        verificationProof: 'Signed Bilingual & Video-Link QA Checklist',
      },
      {
        id: 'PRS-L4',
        horizon: 'Long-Term',
        title: 'Sumana Trust Life Skills Training Course',
        details:
          'Attend and complete the Life Skills Training course by Sumana Trust to build certified experiential facilitation skills for Phase II Teacher Training & Phase III trials.',
        deadline: 'Oct 2027 (2027 Batch)',
        verificationProof: 'Sumana Trust Life Skills Completion Certificate',
      },
      {
        id: 'PRS-L5',
        horizon: 'Long-Term',
        title: 'Manuscript Support & Year 1 ICMR Audit Folder',
        details:
          'Supply tables, references & data extracts for manuscripts; compile consolidated 3-center SoE/UC folder & Y1 Technical Progress draft for PI.',
        deadline: '31 Oct 2027',
        verificationProof: 'Data Tables Delivered + Year 1 Audit Folder Ready',
      },
    ],
  },
  {
    id: 'keerthik-varman',
    name: 'Mr. Keerthik Varman S',
    shortName: 'Keerthik Varman S',
    initials: 'KV',
    roleCategory: 'Project Staff (PTS-II)',
    institution: 'Manakula Vinayagar Institute of Technology',
    institutionShort: 'MIT',
    designation: 'Project Technical Support – II',
    department: 'Department of AI & Machine Learning',
    about:
      'Mr. Keerthik Varman S joined Project GARIMA on 15 December 2026 as Project Technical Support – II at MIT Puducherry. He drives day-to-day technical execution including FRD/ERD design, offline-first PWA prototyping, AES-256-GCM encryption, RBAC isolation, and YouTube demo embedding.',
    jobRole: 'Project Technical Support – II — Full-Stack, Security & Offline PWA Execution (MIT)',
    expertise: [
      'Full-Stack Web & Offline PWA Engineering',
      'Database Design, RBAC & AES-256-GCM Security',
      'Figma Prototyping & QA Testing',
    ],
    responsibilities: [
      'Sets up Git repository, documentation, hardware benchmarks, and FRD/ERD specifications.',
      'Designs and prototypes DB-level RBAC masking and encrypted IndexedDB offline sync.',
      'Builds blinded NGT polling form, Figma prototypes with YouTube video links, and Session Locks.',
      'Reviews vendor deliverables, runs 72-hr offline stress tests, and compiles Phase I technical handover.',
    ],
    sheetLabel: 'Individual Task Sheet 09 — Project Technical Support – II (MIT Tech Hub)',
    reportingLine: 'Reports Daily to Mrs. T. Rajasundari (MIT Co-PI) & Weekly Sat Standup with PI',
    accountabilityNote:
      'Commit code weekly with tags. Zero plaintext student mental health data on device storage; teachers must never view raw PHQ-9/GAD-7 scores.',
    tasks: [
      {
        id: 'PTS2-S1',
        horizon: 'Short-Term',
        title: 'Onboarding & Dev Environment Setup',
        details:
          'Complete MIT joining paperwork; set up private Git repository, issue tracker, Figma workspace, and project documentation wiki.',
        deadline: '15–20 Dec 2026',
        verificationProof: 'Active Git Repo, Figma Workspace & Joining File',
      },
      {
        id: 'PTS2-S2',
        horizon: 'Short-Term',
        title: 'Hardware Setup & Spec Benchmarking',
        details:
          'Assist MIT Co-PI in specifying/verifying Developer Laptop & Digital Tab procurement; benchmark offline PWA performance & YouTube playback on Android tablets.',
        deadline: '20 Jan 2027',
        verificationProof: 'Hardware Acceptance & Tablet Benchmark Note',
      },
      {
        id: 'PTS2-S3',
        horizon: 'Short-Term',
        title: 'Functional Requirements & DB Schema (FRD/ERD)',
        details:
          'Draft technical FRD & ERD covering anonymized Student UIDs, school/batch hierarchy, psychometric scale storage, offline sync queue & video-link schema.',
        deadline: '28 Feb 2027',
        verificationProof: 'FRD v1.0 & Database ERD Document',
      },
      {
        id: 'PTS2-S4',
        horizon: 'Short-Term',
        title: 'RBAC & AES-256 Security Architecture',
        details:
          'Design database-level RBAC (Teacher = masked ID alert only; Clinician = full item scores) + local AES-256-GCM encrypted IndexedDB cache.',
        deadline: '31 Mar 2027',
        verificationProof: 'Security Architecture Spec & Proof-of-Concept Repo',
      },
      {
        id: 'PTS2-S5',
        horizon: 'Short-Term',
        title: 'App Outsourcing Technical Specs',
        details:
          'Prepare technical API specs, wireframing guidelines, and acceptance test criteria for the external app architecture vendor RFP.',
        deadline: '30 Apr 2027',
        verificationProof: 'Vendor Technical Spec Annex (Ready for Tender)',
      },
      {
        id: 'PTS2-L1',
        horizon: 'Long-Term',
        title: 'Digital NGT Polling Tool & Telemetry Prep',
        details:
          'Build/configure the anonymous digital 4-point Likert polling interface for SMVMCH’s Hybrid NGT Expert Panel so I-CVI exports cleanly to Excel/SPSS.',
        deadline: '25 May 2027',
        verificationProof: 'Live Tested Blinded NGT Polling Form',
      },
      {
        id: 'PTS2-L2',
        horizon: 'Long-Term',
        title: 'Bilingual UI/UX Wireframes & YouTube Video Linking',
        details:
          'Translate NGT-validated 4 modules + Tamil/English comic strips + Peer-Buddy mode into clickable Figma prototypes; embed 4 YouTube simulated-session URLs.',
        deadline: '31 Aug 2027',
        verificationProof: 'Figma Prototype v1.0 + Embedded YouTube Links Live',
      },
      {
        id: 'PTS2-L3',
        horizon: 'Long-Term',
        title: 'Digital Safeguards Prototype',
        details:
          'Code and unit-test hard-coded 45-minute weekly Session Locks, 10-minute assessment timers, and mandatory item-completion Next locks.',
        deadline: '20 Sep 2027',
        verificationProof: 'Working Safeguards Demo + Automated Test Logs',
      },
      {
        id: 'PTS2-L4',
        horizon: 'Long-Term',
        title: 'Vendor Code Review & Offline Sync Audit',
        details:
          'Audit outsourced vendor deliverables weekly; stress-test offline-to-cloud sync (zero duplicate UID records after 72-hour outage), video fallback & RBAC check.',
        deadline: '25 Oct 2027',
        verificationProof: 'Offline Sync Stress-Test & RBAC Audit Report',
      },
      {
        id: 'PTS2-L5',
        horizon: 'Long-Term',
        title: 'Phase I Technical Dossier for Year 2 Beta',
        details:
          'Compile complete Architecture Documentation, API Reference, and Deployment Playbook so Phase II school beta-testing (SUS > 68) launches smoothly.',
        deadline: '12 Nov 2027',
        verificationProof: 'Signed Phase I Technical Handover Package',
      },
    ],
  },
  {
    id: 'pts-iii',
    name: 'Project Technical Support – III',
    shortName: 'PTS-III (JIPMER)',
    initials: 'P3',
    roleCategory: 'Project Staff (PTS-III)',
    institution: 'Jawaharlal Institute of Postgraduate Medical Education & Research',
    institutionShort: 'JIPMER',
    designation: 'Project Technical Support – III (1 Post — Recruitment in Progress)',
    department: 'Department of Psychiatry',
    about:
      'The Project Technical Support – III post at JIPMER Puducherry serves as the operational bridge between rural school screening and JIPMER’s tertiary Child & Adolescent Psychiatry referral safety net. Target onboarding is January 2027.',
    jobRole: 'Project Technical Support – III — Clinical Referral & Field Coordination Support (JIPMER)',
    expertise: [
      'Clinical Referral Workflow Mapping',
      'Psychometric Scoring Verification',
      'GFR-Compliant Record Maintenance',
    ],
    responsibilities: [
      'Supports Feb school FGD coordination and school-to-JIPMER/DMHP referral route mapping.',
      'Verifies scoring algorithms, Red Flag cut-offs, and bilingual phrasing for all 7 study scales.',
      'Drafts operational SOP for JIPMER OPD reception of GARIMA Red Flag referrals.',
      'Runs tablet dry-runs with MIT’s PWA prototype and maintains JIPMER voucher binders.',
    ],
    sheetLabel: 'Individual Task Sheet 10 — Project Technical Support – III (JIPMER Clinical Node)',
    reportingLine: 'Reports to Dr. Ragul Ganesh (JIPMER Co-PI) & Coordinates with SMVMCH PRS-I',
    tasks: [
      {
        id: 'PTS3-S1',
        horizon: 'Short-Term',
        title: 'Onboarding & Protocol Alignment',
        details:
          'Complete JIPMER joining formalities; attend joint induction at SMVMCH with PI and PRS-I to align on Phase I deliverables, FGD support & reporting rules.',
        deadline: '25 Jan 2027',
        verificationProof: 'JIPMER Joining File & Joint Induction Sign-Off',
      },
      {
        id: 'PTS3-S2',
        horizon: 'Short-Term',
        title: 'Pre-Exam FGD & Field Referral Mapping',
        details:
          'Support Feb school FGD coordination and map travel times, routes & referral contact points between target schools, DMHP & JIPMER.',
        deadline: '28 Feb 2027',
        verificationProof: 'School-to-JIPMER/DMHP Referral Mapping Report',
      },
      {
        id: 'PTS3-S3',
        horizon: 'Short-Term',
        title: 'Psychometric Scale Digitization Prep',
        details:
          'Verify scoring algorithms, exact Red Flag cut-off flags, and Tamil/English phrasing for PHQ-9, GAD-7, Y-PSC-17, RIBS, MAKS, CAMI & GHSQ.',
        deadline: '31 Mar 2027',
        verificationProof: 'Verified Scoring Key & Cut-Off Specification Sheet',
      },
      {
        id: 'PTS3-S4',
        horizon: 'Short-Term',
        title: 'Clinical Triage Workflow Documentation',
        details:
          'Draft step-by-step operational SOP for JIPMER OPD reception of GARIMA Red Flag referrals (consent, confidentiality, appointment slotting, feedback loop).',
        deadline: '30 Apr 2027',
        verificationProof: 'Draft Clinical Referral Operational Manual',
      },
      {
        id: 'PTS3-L1',
        horizon: 'Long-Term',
        title: 'NGT Expert Coordination Support',
        details:
          'Coordinate logistics and pre-meeting material distribution for JIPMER/external clinical experts participating in the Hybrid NGT Consensus Panel.',
        deadline: '05 Jun 2027',
        verificationProof: 'Expert Coordination & Attendance Log',
      },
      {
        id: 'PTS3-L2',
        horizon: 'Long-Term',
        title: 'Dry-Run of Digital Screening Tablets & Video QA',
        details:
          'Test JIPMER’s 2 procured Digital Tabs with MIT’s offline PWA screening prototype & embedded YouTube demo links; verify Red Flag alert routing latency.',
        deadline: '30 Sep 2027',
        verificationProof: 'Tablet Dry-Run & Alert Latency Log',
      },
      {
        id: 'PTS3-L3',
        horizon: 'Long-Term',
        title: 'JIPMER Financial & Audit Record Maintenance',
        details:
          'Maintain JIPMER dual-copy vouchers, travel logs, stationery stock register, and assist Dr. Ragul Ganesh in compiling JIPMER’s Year 1 UC/SoE.',
        deadline: '05 Nov 2027',
        verificationProof: 'Reconciled JIPMER Voucher Binder & Draft SoE',
      },
    ],
  },
];

export function findStaffById(id: string): StaffProfileRecord | undefined {
  return STAFF_PROFILES.find((s) => s.id === id);
}
