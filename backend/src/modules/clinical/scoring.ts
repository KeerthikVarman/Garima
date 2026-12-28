// Deterministic, rule-versioned clinical screening & research outcome scoring.
// SAFETY RULE (GARIMA Tech Details.docx Section 12):
//   - No AI/ML or probabilistic model may alter approved screening scores,
//     suppress Red Flag alerts, diagnose, or autonomously close referrals.
//   - Screening scores are triage indicators only, NOT clinical diagnoses.

export interface InstrumentItem {
  id: string;
  prompt: string;
  options: { value: number; label: string }[];
  required: true;
  criticalFlag?: boolean;
}

export interface InstrumentDefinition {
  code: string;
  title: string;
  category: 'clinical_screening' | 'stigma_outcome' | 'help_seeking' | 'usability';
  version: string;
  scoring_rule_ver: string;
  time_limit_minutes: number;
  nonDiagnosticNotice: string;
  items: InstrumentItem[];
}

const FREQ_4 = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Several days' },
  { value: 2, label: 'More than half the days' },
  { value: 3, label: 'Nearly every day' },
];

const AGREE_5 = [
  { value: 1, label: 'Strongly disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly agree' },
];

const PSC_3 = [
  { value: 0, label: 'Never' },
  { value: 1, label: 'Sometimes' },
  { value: 2, label: 'Often' },
];

const LIKELY_7 = [
  { value: 1, label: 'Extremely unlikely' },
  { value: 2, label: 'Unlikely' },
  { value: 3, label: 'Somewhat unlikely' },
  { value: 4, label: 'Unsure' },
  { value: 5, label: 'Somewhat likely' },
  { value: 6, label: 'Likely' },
  { value: 7, label: 'Extremely likely' },
];

export const INSTRUMENT_TEMPLATES: InstrumentDefinition[] = [
  {
    code: 'PHQ-9',
    title: 'PHQ-9 Screening Module (Prototype Reference Structure)',
    category: 'clinical_screening',
    version: '1.0.0-sandbox',
    scoring_rule_ver: 'PHQ9-TRIAGE-v1.0',
    time_limit_minutes: 10,
    nonDiagnosticNotice:
      'Screening tool only. Does not diagnose depression. Elevated results route to qualified clinicians (DMHP / JIPMER) for review.',
    items: [
      { id: 'phq1', prompt: 'Over the past 2 weeks, how often have you felt little interest or pleasure in doing things?', options: FREQ_4, required: true },
      { id: 'phq2', prompt: 'Over the past 2 weeks, how often have you felt down, low, or hopeless?', options: FREQ_4, required: true },
      { id: 'phq3', prompt: 'Trouble falling or staying asleep, or sleeping too much?', options: FREQ_4, required: true },
      { id: 'phq4', prompt: 'Feeling tired or having little energy?', options: FREQ_4, required: true },
      { id: 'phq5', prompt: 'Changes in appetite (poor appetite or eating more than usual)?', options: FREQ_4, required: true },
      { id: 'phq6', prompt: 'Feeling bad about yourself or feeling you let others down?', options: FREQ_4, required: true },
      { id: 'phq7', prompt: 'Trouble concentrating on schoolwork, reading, or daily tasks?', options: FREQ_4, required: true },
      { id: 'phq8', prompt: 'Moving or speaking noticeably slower, or feeling unusually restless?', options: FREQ_4, required: true },
      { id: 'phq9', prompt: 'Thoughts that you would be better off not around, or of hurting yourself in some way? (If yes, please tell a trusted adult or clinician immediately.)', options: FREQ_4, required: true, criticalFlag: true },
    ],
  },
  {
    code: 'GAD-7',
    title: 'GAD-7 Anxiety Screening Module (Prototype Reference Structure)',
    category: 'clinical_screening',
    version: '1.0.0-sandbox',
    scoring_rule_ver: 'GAD7-TRIAGE-v1.0',
    time_limit_minutes: 10,
    nonDiagnosticNotice:
      'Screening tool only. Does not diagnose anxiety disorder. Scores at or above approved cut-offs notify authorized clinicians.',
    items: [
      { id: 'gad1', prompt: 'Over the past 2 weeks, feeling nervous, anxious, or on edge?', options: FREQ_4, required: true },
      { id: 'gad2', prompt: 'Not being able to stop or control worrying?', options: FREQ_4, required: true },
      { id: 'gad3', prompt: 'Worrying too much about different things?', options: FREQ_4, required: true },
      { id: 'gad4', prompt: 'Trouble relaxing?', options: FREQ_4, required: true },
      { id: 'gad5', prompt: 'Being so restless that it is hard to sit still?', options: FREQ_4, required: true },
      { id: 'gad6', prompt: 'Becoming easily annoyed or irritable?', options: FREQ_4, required: true },
      { id: 'gad7', prompt: 'Feeling afraid as if something awful might happen?', options: FREQ_4, required: true },
    ],
  },
  {
    code: 'Y-PSC',
    title: 'Y-PSC-17 Psychosocial Screening (Prototype Summary Items)',
    category: 'clinical_screening',
    version: '1.0.0-sandbox',
    scoring_rule_ver: 'YPSC17-TRIAGE-v1.0',
    time_limit_minutes: 10,
    nonDiagnosticNotice:
      'Psychosocial screening indicator only. Clinicians validate clinical needs before any formal diagnosis or treatment plan.',
    items: [
      { id: 'ypsc1', prompt: 'Feel sad or unhappy', options: PSC_3, required: true },
      { id: 'ypsc2', prompt: 'Feel hopeless', options: PSC_3, required: true },
      { id: 'ypsc3', prompt: 'Worry a lot', options: PSC_3, required: true },
      { id: 'ypsc4', prompt: 'Have trouble concentrating', options: PSC_3, required: true },
      { id: 'ypsc5', prompt: 'Feel down on yourself', options: PSC_3, required: true },
      { id: 'ypsc6', prompt: 'Have trouble sitting still or fidget a lot', options: PSC_3, required: true },
      { id: 'ypsc7', prompt: 'Get distracted easily', options: PSC_3, required: true },
      { id: 'ypsc8', prompt: 'Seem to be having less fun', options: PSC_3, required: true },
      { id: 'ypsc9', prompt: 'Fight with other children or peers', options: PSC_3, required: true },
      { id: 'ypsc10', prompt: 'Do not listen to rules', options: PSC_3, required: true },
      { id: 'ypsc11', prompt: 'Do not understand other people’s feelings', options: PSC_3, required: true },
      { id: 'ypsc12', prompt: 'Tease others', options: PSC_3, required: true },
      { id: 'ypsc13', prompt: 'Blame others for your troubles', options: PSC_3, required: true },
      { id: 'ypsc14', prompt: 'Take things that do not belong to you', options: PSC_3, required: true },
      { id: 'ypsc15', prompt: 'Refuse to share', options: PSC_3, required: true },
      { id: 'ypsc16', prompt: 'Daydream too much during class', options: PSC_3, required: true },
      { id: 'ypsc17', prompt: 'Act as if driven by a motor', options: PSC_3, required: true },
    ],
  },
  {
    code: 'RIBS',
    title: 'RIBS Stigma & Intended Behaviour (Prototype Sample)',
    category: 'stigma_outcome',
    version: '1.0.0-sandbox',
    scoring_rule_ver: 'RIBS-RESEARCH-v1.0',
    time_limit_minutes: 10,
    nonDiagnosticNotice: 'Research attitude measurement only. Never triggers individual clinical labeling.',
    items: [
      { id: 'ribs1', prompt: 'In the future, I would be willing to sit and study alongside someone experiencing a mental health problem.', options: AGREE_5, required: true },
      { id: 'ribs2', prompt: 'In the future, I would be willing to continue a friendship with someone experiencing a mental health problem.', options: AGREE_5, required: true },
      { id: 'ribs3', prompt: 'In the future, I would be willing to collaborate on a school project with someone who sought mental health care.', options: AGREE_5, required: true },
      { id: 'ribs4', prompt: 'In the future, I would be willing to live in a neighborhood near someone with a mental health condition.', options: AGREE_5, required: true },
    ],
  },
  {
    code: 'GHSQ',
    title: 'GHSQ Help-Seeking Intent (Prototype Sample)',
    category: 'help_seeking',
    version: '1.0.0-sandbox',
    scoring_rule_ver: 'GHSQ-RESEARCH-v1.0',
    time_limit_minutes: 10,
    nonDiagnosticNotice: 'Measures willingness to seek help from formal and informal sources for research evaluation.',
    items: [
      { id: 'ghsq1', prompt: 'If you were experiencing a personal or emotional problem, how likely would you seek help from a trusted teacher?', options: LIKELY_7, required: true },
      { id: 'ghsq2', prompt: 'How likely would you seek help from a parent or family guardian?', options: LIKELY_7, required: true },
      { id: 'ghsq3', prompt: 'How likely would you seek help from a doctor or mental health professional (e.g., AFHC / DMHP)?', options: LIKELY_7, required: true },
      { id: 'ghsq4', prompt: 'How likely would you seek help from a school or hospital counsellor?', options: LIKELY_7, required: true },
    ],
  },
];

export interface ScoreEvaluation {
  totalScore: number;
  severityBand: string;
  isRedFlag: boolean;
  severityLevel: 'elevated' | 'high' | 'acute' | null;
  redFlagReason: string | null;
  maskedTeacherPrompt: string | null;
}

export function evaluateSubmission(
  instrumentCode: string,
  answers: Record<string, number>,
): ScoreEvaluation {
  const values = Object.values(answers).map((v) => Number(v));
  const totalScore = values.reduce((acc, n) => acc + (Number.isFinite(n) ? n : 0), 0);

  if (instrumentCode === 'PHQ-9') {
    const item9 = Number(answers.phq9 ?? 0);
    if (item9 > 0) {
      return {
        totalScore,
        severityBand: totalScore >= 15 ? 'moderately_severe_or_severe' : 'critical_item_flagged',
        isRedFlag: true,
        severityLevel: 'acute',
        redFlagReason: `PHQ-9 item 9 positive (${item9}); total score ${totalScore}. Requires immediate authorized clinical review.`,
        maskedTeacherPrompt: 'Support follow-up required: please initiate the confidential referral protocol for this student UID.',
      };
    }
    if (totalScore >= 15) {
      return {
        totalScore,
        severityBand: totalScore >= 20 ? 'severe' : 'moderately_severe',
        isRedFlag: true,
        severityLevel: 'high',
        redFlagReason: `PHQ-9 score ${totalScore} exceeds high triage cut-off (≥15).`,
        maskedTeacherPrompt: 'Support follow-up required: please initiate the confidential referral protocol for this student UID.',
      };
    }
    if (totalScore >= 10) {
      return {
        totalScore,
        severityBand: 'moderate',
        isRedFlag: true,
        severityLevel: 'elevated',
        redFlagReason: `PHQ-9 score ${totalScore} meets moderate triage cut-off (≥10).`,
        maskedTeacherPrompt: 'Confidential check-in requested: route student UID via the standard support pathway.',
      };
    }
    return {
      totalScore,
      severityBand: totalScore >= 5 ? 'mild' : 'minimal',
      isRedFlag: false,
      severityLevel: null,
      redFlagReason: null,
      maskedTeacherPrompt: null,
    };
  }

  if (instrumentCode === 'GAD-7') {
    if (totalScore >= 15) {
      return {
        totalScore,
        severityBand: 'severe',
        isRedFlag: true,
        severityLevel: 'high',
        redFlagReason: `GAD-7 score ${totalScore} exceeds severe anxiety screening threshold (≥15).`,
        maskedTeacherPrompt: 'Support follow-up required: please initiate the confidential referral protocol for this student UID.',
      };
    }
    if (totalScore >= 10) {
      return {
        totalScore,
        severityBand: 'moderate',
        isRedFlag: true,
        severityLevel: 'elevated',
        redFlagReason: `GAD-7 score ${totalScore} meets moderate anxiety screening threshold (≥10).`,
        maskedTeacherPrompt: 'Confidential check-in requested: route student UID via the standard support pathway.',
      };
    }
    return {
      totalScore,
      severityBand: totalScore >= 5 ? 'mild' : 'minimal',
      isRedFlag: false,
      severityLevel: null,
      redFlagReason: null,
      maskedTeacherPrompt: null,
    };
  }

  if (instrumentCode === 'Y-PSC') {
    if (totalScore >= 15) {
      return {
        totalScore,
        severityBand: 'elevated_psychosocial_distress',
        isRedFlag: true,
        severityLevel: 'elevated',
        redFlagReason: `Y-PSC-17 total score ${totalScore} meets clinical screening threshold (≥15).`,
        maskedTeacherPrompt: 'Confidential check-in requested: route student UID via the standard support pathway.',
      };
    }
    return {
      totalScore,
      severityBand: 'within_screen_range',
      isRedFlag: false,
      severityLevel: null,
      redFlagReason: null,
      maskedTeacherPrompt: null,
    };
  }

  // Non-clinical research scales (RIBS, MAKS, CAMI, GHSQ) NEVER trigger clinical Red Flags.
  const mean = values.length > 0 ? Number((totalScore / values.length).toFixed(2)) : 0;
  return {
    totalScore: mean,
    severityBand: 'research_mean',
    isRedFlag: false,
    severityLevel: null,
    redFlagReason: null,
    maskedTeacherPrompt: null,
  };
}
