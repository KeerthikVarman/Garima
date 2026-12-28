import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AuthUser, apiRequest, clearSession } from '../lib/api';
import {
  EncryptedQueueItem,
  SyncReceiptRecord,
  acknowledgeAndPurgeQueueItem,
  cacheAssessmentPackages,
  decryptQueueItemForSync,
  enqueueEncryptedSubmission,
  getCachedAssessmentPackages,
  getLocalReceipts,
  getQueuedEncryptedItems,
  wipeSessionVaultState,
} from '../offline/encryptedStore';
import { useRouter } from '../components/Router';

interface AssessmentPkg {
  code: string;
  title: string;
  category: string;
  version: string;
  timeLimitMinutes: number;
  nonDiagnosticNotice: string;
  items: Array<{ id: string; prompt: string; options: Array<{ value: number; label: string }> }>;
}

export function StudentPwaPortal({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const { navigate } = useRouter();
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [packages, setPackages] = useState<AssessmentPkg[]>([]);
  const [studentUids, setStudentUids] = useState<string[]>([]);
  const [selectedUid, setSelectedUid] = useState<string>(user.studentUid || '');
  const [activePkg, setActivePkg] = useState<AssessmentPkg | null>(null);
  const [itemIndex, setItemIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [queue, setQueue] = useState<EncryptedQueueItem[]>([]);
  const [receipts, setReceipts] = useState<SyncReceiptRecord[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [cleanConfirmed, setCleanConfirmed] = useState(false);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  async function refreshLocalVault() {
    try {
      setQueue(await getQueuedEncryptedItems());
      setReceipts(await getLocalReceipts());
    } catch {
      // IndexedDB unavailable
    }
  }

  useEffect(() => {
    async function load() {
      try {
        const res = await apiRequest<{ studentUids: string[]; packages: AssessmentPkg[] }>('/assessments/packages');
        setPackages(res.packages);
        setStudentUids(res.studentUids);
        if (!selectedUid && res.studentUids[0]) setSelectedUid(res.studentUids[0]);
        await cacheAssessmentPackages(res.packages);
      } catch {
        const cached = await getCachedAssessmentPackages();
        if (cached.length > 0) setPackages(cached);
        setMessage('Loaded cached assessment packages from IndexedDB (offline mode).');
      }
      await refreshLocalVault();
    }
    load();
  }, []);

  useEffect(() => {
    if (!activePkg) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [activePkg]);

  function startAssessment(pkg: AssessmentPkg) {
    setActivePkg(pkg);
    setItemIndex(0);
    setAnswers({});
    setSecondsLeft(pkg.timeLimitMinutes * 60);
    setStartedAt(Date.now());
    setMessage('');
    setError('');
    setCleanConfirmed(false);
  }

  async function finishAndEncrypt() {
    if (!activePkg) return;
    const targetUid = user.studentUid || selectedUid;
    if (!targetUid) {
      setError('Select a student UID before submitting.');
      return;
    }
    const idempotencyKey = `sub-${targetUid}-${activePkg.code}-${Date.now()}`;
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    try {
      await enqueueEncryptedSubmission({
        idempotencyKey,
        studentUid: targetUid,
        instrumentCode: activePkg.code,
        timepoint: 'baseline',
        collectionMethod: 'single_device_rotation',
        answers,
        durationSeconds,
      });
      setActivePkg(null);
      setAnswers({});
      await refreshLocalVault();
      setMessage('Assessment encrypted with AES-256-GCM and saved inside IndexedDB. Ready to sync when online.');
    } catch (err: any) {
      setError(err?.message || 'Could not encrypt response in IndexedDB.');
    }
  }

  async function syncNow() {
    setSyncing(true);
    setError('');
    setMessage('');
    try {
      const items = await getQueuedEncryptedItems();
      if (items.length === 0) {
        setMessage('Sync queue is already empty.');
        return;
      }
      const decryptedBatch = [];
      for (const item of items) {
        const dec = await decryptQueueItemForSync(item);
        decryptedBatch.push({
          idempotencyKey: item.idempotencyKey,
          studentUid: item.studentUid,
          instrumentCode: item.instrumentCode,
          timepoint: item.timepoint,
          collectionMethod: item.collectionMethod,
          answers: dec.answers,
          durationSeconds: dec.durationSeconds,
          encryptedEnvelopeMeta: {
            algorithm: 'AES-256-GCM',
            payloadHash: item.payloadHash,
            ivLength: 12,
          },
        });
      }

      const res = await apiRequest<{ receipts: any[] }>('/sync/batches', {
        method: 'POST',
        body: { submissions: decryptedBatch },
      });

      for (const r of res.receipts) {
        const matched = items.find((i) => i.idempotencyKey === r.idempotencyKey);
        if (matched && r.status !== 'rejected') {
          await acknowledgeAndPurgeQueueItem(matched, {
            idempotencyKey: r.idempotencyKey,
            serverReceiptId: r.serverReceiptId,
            studentUid: matched.studentUid,
            status: r.status,
            conflictType: r.conflictType,
            receivedAt: r.receivedAt,
          });
        }
      }
      await refreshLocalVault();
      setMessage(`Synced ${res.receipts.length} item(s). Acknowledged encrypted payloads have been purged from local IndexedDB.`);
    } catch (err: any) {
      setError(err?.message || 'Offline sync failed — encrypted items remain safe in IndexedDB.');
    } finally {
      setSyncing(false);
    }
  }

  async function rotateDeviceCleanly() {
    setAnswers({});
    setActivePkg(null);
    setItemIndex(0);
    await wipeSessionVaultState(false);
    setCleanConfirmed(true);
    setMessage('In-memory responses and ephemeral session keys cleared. Ready for next student.');
    if (user.role === 'STUDENT') {
      clearSession();
      onLogout();
      navigate('/platform');
    }
  }

  const currentItem = activePkg?.items[itemIndex];
  const currentAnswered = currentItem ? answers[currentItem.id] !== undefined : false;
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div>
      <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
        <div>
          <span className="section-kicker">Progressive Web Application · Offline-First</span>
          <h1 className="mb-0" style={{ fontSize: '1.65rem' }}>Student Assessment PWA</h1>
        </div>
        <div className="flex gap-2 items-center">
          <span className={`badge ${isOnline ? 'badge-ok' : 'badge-warn'}`}>
            {isOnline ? <Wifi size={13} aria-hidden="true" /> : <WifiOff size={13} aria-hidden="true" />}
            {isOnline ? 'Online' : 'Offline Mode'}
          </span>
          <span className="badge badge-navy">
            <Lock size={12} aria-hidden="true" /> AES-256-GCM IndexedDB
          </span>
        </div>
      </div>

      {message && <div className="callout callout-ok mb-3 text-sm">{message}</div>}
      {error && <div className="callout callout-danger mb-3 text-sm">{error}</div>}
      {cleanConfirmed && (
        <div className="callout mb-3 text-sm">
          <ShieldCheck size={15} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
          Clean-session rotation verified: prior student answers cleared from device memory.
        </div>
      )}

      {!activePkg ? (
        <>
          <div className="card card-accent mb-3">
            <div className="flex justify-between flex-wrap gap-3 items-center">
              <div>
                <h2 className="mb-1" style={{ fontSize: '1.15rem' }}>Assigned Supervised Assessment Packages</h2>
                <p className="text-xs muted mb-0">
                  One question per screen · Required-answer Next lock · 10-minute assessment window · Zero plain localStorage storage.
                </p>
              </div>
              {!user.studentUid && studentUids.length > 0 && (
                <div className="flex items-center gap-2">
                  <label htmlFor="uid-sel" className="text-sm" style={{ fontWeight: 600 }}>Student UID:</label>
                  <select id="uid-sel" className="select" style={{ width: 'auto' }} value={selectedUid} onChange={(e) => setSelectedUid(e.target.value)}>
                    {studentUids.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="grid grid-3 mt-3">
              {packages.map((pkg) => (
                <div key={pkg.code} className="card" style={{ background: 'var(--g-bg)' }}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="badge badge-navy">{pkg.code}</span>
                    <span className="text-xs muted">{pkg.items.length} items · {pkg.timeLimitMinutes} min</span>
                  </div>
                  <h3 style={{ fontSize: '0.98rem' }}>{pkg.title}</h3>
                  <p className="text-xs muted">{pkg.nonDiagnosticNotice}</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => startAssessment(pkg)}>
                    Start Assessment
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-2">
            <div className="card">
              <div className="flex justify-between items-center mb-2">
                <h3 className="mb-0">Encrypted Offline Sync Queue ({queue.length})</h3>
                <button type="button" className="btn btn-navy btn-sm" onClick={syncNow} disabled={syncing || queue.length === 0}>
                  <RefreshCw size={14} aria-hidden="true" /> {syncing ? 'Syncing…' : 'Sync Encrypted Batch'}
                </button>
              </div>
              {queue.length === 0 ? (
                <p className="text-sm muted mb-0">No pending encrypted submissions in IndexedDB.</p>
              ) : (
                <ul className="text-xs" style={{ paddingLeft: '1.1rem', marginBottom: 0 }}>
                  {queue.map((q) => (
                    <li key={q.idempotencyKey} className="mb-1">
                      <strong>{q.instrumentCode}</strong> ({q.studentUid}) — encrypted SHA-256: <span className="mono">{q.payloadHash.slice(0, 12)}…</span>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" className="btn btn-outline btn-sm mt-3" onClick={rotateDeviceCleanly}>
                <RotateCcw size={14} aria-hidden="true" /> Single-Device Clean Rotation &amp; Wipe
              </button>
            </div>

            <div className="card">
              <h3 className="mb-2">Server Sync Receipts ({receipts.length})</h3>
              {receipts.length === 0 ? (
                <p className="text-sm muted mb-0">No acknowledged receipts recorded on this device yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Receipt</th><th>UID</th><th>Status</th></tr></thead>
                    <tbody>
                      {receipts.map((r) => (
                        <tr key={r.idempotencyKey}>
                          <td className="mono text-xs">{r.serverReceiptId}</td>
                          <td className="text-xs">{r.studentUid}</td>
                          <td>
                            <span className={`badge ${r.status === 'quarantined_conflict' ? 'badge-warn' : 'badge-ok'}`}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="card card-navy-accent" style={{ maxWidth: 680, margin: '0 auto' }}>
          <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
            <span className="badge badge-navy">{activePkg.code} · Question {itemIndex + 1} of {activePkg.items.length}</span>
            <span className={`badge ${secondsLeft < 60 ? 'badge-danger' : 'badge-teal'}`}>
              <Clock size={13} aria-hidden="true" /> {mins}:{secs}
            </span>
          </div>

          <div style={{ height: 6, background: 'var(--g-surface-alt)', borderRadius: 99, overflow: 'hidden', marginBottom: '1.25rem' }}>
            <div style={{ width: `${((itemIndex + 1) / activePkg.items.length) * 100}%`, height: '100%', background: 'var(--g-teal)' }} />
          </div>

          <p className="text-xs muted mb-2">Take your time — pause quietly if needed and ask the teacher or facilitator if you have questions.</p>

          {currentItem && (
            <>
              <h2 style={{ fontSize: '1.28rem', marginBottom: '1.1rem' }}>{currentItem.prompt}</h2>
              <div className="flex" style={{ flexDirection: 'column', gap: '0.6rem' }}>
                {currentItem.options.map((opt) => {
                  const selected = answers[currentItem.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`option-btn ${selected ? 'selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentItem.id]: opt.value }))}
                    >
                      <span className="badge badge-navy" style={{ width: 26, justifyContent: 'center' }}>{opt.value}</span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {secondsLeft === 0 && (
            <div className="callout callout-warn mt-3 text-sm">
              10-minute assessment window reached. Please notify the facilitator or finish your current answer.
            </div>
          )}

          <div className="flex justify-between items-center mt-4 gap-2">
            <button
              type="button"
              className="btn btn-outline"
              disabled={itemIndex === 0}
              onClick={() => setItemIndex((i) => Math.max(0, i - 1))}
            >
              Previous
            </button>
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActivePkg(null); setAnswers({}); }}>
                Cancel Attempt
              </button>
              {itemIndex < activePkg.items.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!currentAnswered}
                  onClick={() => setItemIndex((i) => i + 1)}
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!currentAnswered}
                  onClick={finishAndEncrypt}
                >
                  <CheckCircle2 size={16} aria-hidden="true" /> Encrypt &amp; Save
                </button>
              )}
            </div>
          </div>
          {!currentAnswered && (
            <p className="text-xs muted mt-2 mb-0">Required-answer lock active: select an option above to unlock Next.</p>
          )}
        </div>
      )}
    </div>
  );
}
