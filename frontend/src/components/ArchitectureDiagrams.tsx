import React from 'react';

export function DiagramSvg({ id }: { id: string }) {
  if (id === 'journey') {
    return (
      <svg viewBox="0 0 860 220" width="100%" role="img" aria-label="Human-centred GARIMA journey diagram">
        <rect x="0" y="0" width="860" height="220" rx="12" fill="#f8fbfd" stroke="#d7e1ea" />
        {[
          { x: 24, t: '1. Clinician', s: 'Authors course &\nassessment rules', c: '#0b2545' },
          { x: 192, t: '2. Teacher', s: 'Learns & delivers\n4 weekly sessions', c: '#163a66' },
          { x: 360, t: '3. Student PWA', s: '1 item/screen · offline\nencrypted capture', c: '#0f766e' },
          { x: 528, t: '4. Masked Alert', s: 'Teacher sees prompt;\nzero clinical scores', c: '#b45309' },
          { x: 696, t: '5. Clinical Node', s: 'DMHP / JIPMER review\n& referral care', c: '#0d9488' },
        ].map((box, idx) => (
          <g key={box.t}>
            <rect x={box.x} y={62} width="140" height="96" rx="10" fill={box.c} />
            <text x={box.x + 70} y={96} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {box.t}
            </text>
            {box.s.split('\n').map((line, i) => (
              <text key={line} x={box.x + 70} y={119 + i * 16} textAnchor="middle" fill="#e2f1f4" fontSize="11">
                {line}
              </text>
            ))}
            {idx < 4 && (
              <path d={`M ${box.x + 144} 110 L ${box.x + 164} 110`} stroke="#0f766e" strokeWidth="3" markerEnd="url(#arr)" />
            )}
          </g>
        ))}
        <defs>
          <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#0f766e" />
          </marker>
        </defs>
        <text x="430" y="34" textAnchor="middle" fill="#0b2545" fontSize="13" fontWeight="700">
          Human-Centred Journey: Schools ↔ Teachers ↔ Adolescents ↔ Clinicians
        </text>
        <text x="430" y="192" textAnchor="middle" fill="#4a6078" fontSize="11">
          Privacy rule: Student responses never cross to other students; clinical scores never appear in Teacher views.
        </text>
      </svg>
    );
  }

  if (id === 'redflag') {
    return (
      <svg viewBox="0 0 860 270" width="100%" role="img" aria-label="Red Flag clinical triage workflow diagram">
        <rect x="0" y="0" width="860" height="270" rx="12" fill="#f8fbfd" stroke="#d7e1ea" />
        <text x="430" y="28" textAnchor="middle" fill="#0b2545" fontSize="13" fontWeight="700">
          Deterministic Red Flag Protocol (No AI Diagnosis / No Silent Closure)
        </text>
        <rect x="24" y="96" width="142" height="72" rx="8" fill="#0b2545" />
        <text x="95" y="128" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Assessment</text>
        <text x="95" y="146" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">PHQ-9 · GAD-7 · Y-PSC</text>

        <path d="M 166 132 L 198 132" stroke="#0f766e" strokeWidth="3" />
        <rect x="198" y="96" width="150" height="72" rx="8" fill="#0f766e" />
        <text x="273" y="128" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Validated Rules</text>
        <text x="273" y="146" textAnchor="middle" fill="#d1fae5" fontSize="10.5">Versioned cut-offs</text>

        <path d="M 348 132 L 382 132" stroke="#b91c1c" strokeWidth="3" />
        <rect x="382" y="96" width="140" height="72" rx="8" fill="#991b1b" />
        <text x="452" y="128" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Red Flag Event</text>
        <text x="452" y="146" textAnchor="middle" fill="#fee2e2" fontSize="10.5">Transactional outbox</text>

        {/* Split to teacher masked and clinician full */}
        <path d="M 522 115 L 570 74" stroke="#b45309" strokeWidth="2.5" />
        <rect x="570" y="42" width="260" height="68" rx="8" fill="#fef7e6" stroke="#e5b84b" strokeWidth="2" />
        <text x="700" y="69" textAnchor="middle" fill="#744d00" fontSize="12" fontWeight="700">Teacher Portal (Masked Alert)</text>
        <text x="700" y="88" textAnchor="middle" fill="#744d00" fontSize="10.5">UID + Follow-up prompt ONLY · No score/notes</text>

        <path d="M 522 148 L 570 186" stroke="#0f766e" strokeWidth="2.5" />
        <rect x="570" y="150" width="260" height="76" rx="8" fill="#e6f5f3" stroke="#0f766e" strokeWidth="2" />
        <text x="700" y="177" textAnchor="middle" fill="#0b2545" fontSize="12" fontWeight="700">Clinician Portal (DMHP / JIPMER)</text>
        <text x="700" y="196" textAnchor="middle" fill="#0f766e" fontSize="10.5">Assigned case score, items, referral &amp; review</text>
        <text x="700" y="212" textAnchor="middle" fill="#0f766e" fontSize="10">Notification failure keeps case OPEN</text>

        <text x="430" y="250" textAnchor="middle" fill="#4a6078" fontSize="11">
          Referral notifications ≠ completed referrals · Clinician sign-off required to record review and resolution.
        </text>
      </svg>
    );
  }

  if (id === 'masterdata') {
    return (
      <svg viewBox="0 0 860 270" width="100%" role="img" aria-label="Master operational database and tenant projections diagram">
        <rect x="0" y="0" width="860" height="270" rx="12" fill="#f8fbfd" stroke="#d7e1ea" />
        <text x="430" y="28" textAnchor="middle" fill="#0b2545" fontSize="13" fontWeight="700">
          Canonical Write Model → Outbox → Isolated Projections &amp; Analytical Lake
        </text>
        <rect x="30" y="66" width="210" height="145" rx="10" fill="#0b2545" />
        <text x="135" y="96" textAnchor="middle" fill="#5eead4" fontSize="12" fontWeight="700">PostgreSQL Master DB</text>
        <text x="135" y="118" textAnchor="middle" fill="#e2ecf5" fontSize="10.5">Canonical transactional writes</text>
        <text x="135" y="138" textAnchor="middle" fill="#e2ecf5" fontSize="10.5">RLS + tenant_id isolation</text>
        <text x="135" y="164" textAnchor="middle" fill="#fde68a" fontSize="10.5">Separated Identity Vault</text>
        <text x="135" y="186" textAnchor="middle" fill="#99f6e4" fontSize="10.5">outbox_events table</text>

        <path d="M 240 138 L 310 138" stroke="#0f766e" strokeWidth="3" />
        <rect x="310" y="102" width="145" height="72" rx="8" fill="#0f766e" />
        <text x="382" y="134" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Outbox Relay</text>
        <text x="382" y="152" textAnchor="middle" fill="#d1fae5" fontSize="10">Idempotent events</text>

        <path d="M 455 118 L 515 72" stroke="#0b2545" strokeWidth="2" />
        <path d="M 455 138 L 515 138" stroke="#0b2545" strokeWidth="2" />
        <path d="M 455 158 L 515 204" stroke="#0b2545" strokeWidth="2" />

        <rect x="515" y="44" width="310" height="50" rx="8" fill="#ffffff" stroke="#b8c9d8" strokeWidth="1.5" />
        <text x="670" y="66" textAnchor="middle" fill="#0b2545" fontSize="11.5" fontWeight="700">School Projection</text>
        <text x="670" y="83" textAnchor="middle" fill="#4a6078" fontSize="10">UID, attendance, completion, masked prompt</text>

        <rect x="515" y="112" width="310" height="50" rx="8" fill="#e6f5f3" stroke="#0f766e" strokeWidth="1.5" />
        <text x="670" y="134" textAnchor="middle" fill="#0b2545" fontSize="11.5" fontWeight="700">Clinician Projection</text>
        <text x="670" y="151" textAnchor="middle" fill="#0f766e" fontSize="10">Assigned scores, item answers, referrals</text>

        <rect x="515" y="180" width="310" height="54" rx="8" fill="#eef3f7" stroke="#163a66" strokeWidth="1.5" />
        <text x="670" y="202" textAnchor="middle" fill="#0b2545" fontSize="11.5" fontWeight="700">Research Projection → Data Lake (Future)</text>
        <text x="670" y="220" textAnchor="middle" fill="#4a6078" fontSize="10">De-identified Bronze → Silver → Gold zones</text>
      </svg>
    );
  }

  if (id === 'offline') {
    return (
      <svg viewBox="0 0 860 220" width="100%" role="img" aria-label="Offline encrypted sync lifecycle diagram">
        <rect x="0" y="0" width="860" height="220" rx="12" fill="#f8fbfd" stroke="#d7e1ea" />
        <text x="430" y="30" textAnchor="middle" fill="#0b2545" fontSize="13" fontWeight="700">
          Offline-First Assessment &amp; Sync Lifecycle (AES-256-GCM + Idempotency)
        </text>
        {[
          { x: 24, t: '1. Cached Shell', s: 'Service Worker +\nassessment package', c: '#163a66' },
          { x: 192, t: '2. Local Capture', s: '1 item/screen +\nhard Next lock', c: '#0b2545' },
          { x: 360, t: '3. Encrypted IDB', s: 'Web Crypto API\nAES-256-GCM + IV', c: '#0f766e' },
          { x: 528, t: '4. Sync API', s: 'Idempotency key +\nconflict quarantine', c: '#0d9488' },
          { x: 696, t: '5. Receipt & Wipe', s: 'Server receipt saved;\nlocal payload purged', c: '#11573b' },
        ].map((b, i) => (
          <g key={b.t}>
            <rect x={b.x} y={62} width="140" height="92" rx="9" fill={b.c} />
            <text x={b.x + 70} y={96} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">{b.t}</text>
            {b.s.split('\n').map((ln, idx) => (
              <text key={ln} x={b.x + 70} y={118 + idx * 16} textAnchor="middle" fill="#e6f5f3" fontSize="10.5">{ln}</text>
            ))}
            {i < 4 && <path d={`M ${b.x + 144} 108 L ${b.x + 164} 108`} stroke="#0f766e" strokeWidth="3" />}
          </g>
        ))}
        <text x="430" y="190" textAnchor="middle" fill="#4a6078" fontSize="11">
          Zero sensitive assessment data in localStorage · Clean logout wipes session state before next student rotates onto tablet.
        </text>
      </svg>
    );
  }

  if (id === 'isolation') {
    return (
      <svg viewBox="0 0 860 220" width="100%" role="img" aria-label="Defence-in-depth multi-tenant isolation diagram">
        <rect x="0" y="0" width="860" height="220" rx="12" fill="#f8fbfd" stroke="#d7e1ea" />
        <text x="430" y="30" textAnchor="middle" fill="#0b2545" fontSize="13" fontWeight="700">
          Defence-in-Depth Multi-Tenant Authorization Layers
        </text>
        {[
          { x: 24, w: 152, t: 'Layer 1', s: 'Identity & MFA\nSigned claims' },
          { x: 192, w: 152, t: 'Layer 2', s: 'API AuthGuard\nTenant + Role' },
          { x: 360, w: 152, t: 'Layer 3', s: 'ABAC Policy\nAssigned schools' },
          { x: 528, w: 152, t: 'Layer 4', s: 'PostgreSQL RLS\nRow isolation' },
          { x: 696, w: 140, t: 'Layer 5', s: 'Projections +\nAppend Audit' },
        ].map((l, idx) => (
          <g key={l.t}>
            <rect x={l.x} y={64} width={l.w} height="92" rx="9" fill={idx % 2 === 0 ? '#0b2545' : '#0f766e'} />
            <text x={l.x + l.w / 2} y={92} textAnchor="middle" fill="#5eead4" fontSize="11" fontWeight="700">{l.t}</text>
            {l.s.split('\n').map((ln, i) => (
              <text key={ln} x={l.x + l.w / 2} y={118 + i * 17} textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="600">{ln}</text>
            ))}
          </g>
        ))}
        <text x="430" y="190" textAnchor="middle" fill="#4a6078" fontSize="11">
          Deny by default · Technical Platform Admins receive zero clinical score/note access by default.
        </text>
      </svg>
    );
  }

  // Default: logical architecture stack
  return (
    <svg viewBox="0 0 860 270" width="100%" role="img" aria-label="Logical platform architecture diagram">
      <rect x="0" y="0" width="860" height="270" rx="12" fill="#f8fbfd" stroke="#d7e1ea" />
      <text x="430" y="26" textAnchor="middle" fill="#0b2545" fontSize="13" fontWeight="700">
        How the GARIMA Platform Protects Data &amp; Supports Care (5 Layers)
      </text>
      {[
        { y: 42, h: 36, c: '#0f766e', t: '1. Classroom & Clinic Screens  ·  Separate views for Students, Teachers, Doctors & Coordinators' },
        { y: 86, h: 36, c: '#163a66', t: '2. Security Check Doorway  ·  Confirms identity, school & role before every request' },
        { y: 130, h: 42, c: '#0b2545', t: '3. Core Study Workflows  ·  Courses · Offline Assessments · Approved Screening Rules · Referrals' },
        { y: 180, h: 34, c: '#334e68', t: '4. Safeguard Services  ·  Sign-In & MFA · Alerts · Permanent Activity Audit Log' },
        { y: 222, h: 34, c: '#11573b', t: '5. Protected Data Storage  ·  Locked Institutional Database · Separate Student Identity Codes' },
      ].map((row) => (
        <g key={row.t}>
          <rect x="28" y={row.y} width="804" height={row.h} rx="7" fill={row.c} />
          <text x="430" y={row.y + row.h / 2 + 4} textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="600">
            {row.t}
          </text>
        </g>
      ))}
    </svg>
  );
}
