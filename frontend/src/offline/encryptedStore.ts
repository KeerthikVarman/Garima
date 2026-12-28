// Project GARIMA Offline-First Encrypted Storage
// Uses IndexedDB + Web Crypto API (AES-256-GCM, 96-bit unique IV).
// SAFETY RULE: Never store sensitive student assessment responses in plain localStorage.

export interface EncryptedQueueItem {
  idempotencyKey: string;
  studentUid: string;
  instrumentCode: string;
  timepoint: 'baseline' | 'month_3' | 'month_6';
  collectionMethod: 'digital_self' | 'single_device_rotation' | 'paper_manual_entry' | 'triage_mini_form';
  ivBase64: string;
  cipherBase64: string;
  payloadHash: string;
  retryCount: number;
  status: 'queued' | 'error';
  lastError?: string;
  createdAt: string;
}

export interface SyncReceiptRecord {
  idempotencyKey: string;
  serverReceiptId: string;
  studentUid: string;
  status: string;
  receivedAt: string;
  conflictType?: string;
}

const DB_NAME = 'garima_offline_vault_v1';
const DB_VERSION = 1;
const STORES = {
  packages: 'assessment_packages',
  queue: 'encrypted_sync_queue',
  receipts: 'sync_receipts',
  keys: 'ephemeral_keys',
};

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function sha256Base16(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function generateSessionAesKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

export async function encryptPayload(key: CryptoKey, payload: unknown) {
  const json = JSON.stringify(payload);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(json);
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  const cipherBytes = new Uint8Array(cipherBuffer);
  const payloadHash = await sha256Base16(json);
  return {
    ivBase64: bytesToBase64(iv),
    cipherBase64: bytesToBase64(cipherBytes),
    payloadHash,
  };
}

export async function decryptPayload<T = unknown>(key: CryptoKey, ivBase64: string, cipherBase64: string): Promise<T> {
  const iv = base64ToBytes(ivBase64);
  const cipher = base64ToBytes(cipherBase64);
  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
    key,
    cipher.buffer as ArrayBuffer,
  );
  return JSON.parse(new TextDecoder().decode(plainBuffer)) as T;
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.packages)) db.createObjectStore(STORES.packages, { keyPath: 'code' });
      if (!db.objectStoreNames.contains(STORES.queue)) db.createObjectStore(STORES.queue, { keyPath: 'idempotencyKey' });
      if (!db.objectStoreNames.contains(STORES.receipts)) db.createObjectStore(STORES.receipts, { keyPath: 'idempotencyKey' });
      if (!db.objectStoreNames.contains(STORES.keys)) db.createObjectStore(STORES.keys, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getOrCreateDeviceKey(db: IDBDatabase): Promise<CryptoKey> {
  const existing = await new Promise<CryptoKey | null>((resolve, reject) => {
    const tx = db.transaction(STORES.keys, 'readonly');
    const req = tx.objectStore(STORES.keys).get('active_queue_key');
    req.onsuccess = () => resolve(req.result?.key ?? null);
    req.onerror = () => reject(req.error);
  });
  if (existing) return existing;

  // Non-extractable key stored as structured CryptoKey handle in IndexedDB
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORES.keys, 'readwrite');
    tx.objectStore(STORES.keys).put({ id: 'active_queue_key', key, createdAt: new Date().toISOString() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return key;
}

export async function cacheAssessmentPackages(packages: any[]): Promise<void> {
  const db = await openVaultDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORES.packages, 'readwrite');
    const store = tx.objectStore(STORES.packages);
    for (const pkg of packages) store.put(pkg);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function getCachedAssessmentPackages(): Promise<any[]> {
  const db = await openVaultDb();
  const rows = await new Promise<any[]>((resolve, reject) => {
    const tx = db.transaction(STORES.packages, 'readonly');
    const req = tx.objectStore(STORES.packages).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return rows;
}

export async function enqueueEncryptedSubmission(input: {
  idempotencyKey: string;
  studentUid: string;
  instrumentCode: string;
  timepoint: 'baseline' | 'month_3' | 'month_6';
  collectionMethod: 'digital_self' | 'single_device_rotation' | 'paper_manual_entry' | 'triage_mini_form';
  answers: Record<string, number>;
  durationSeconds: number;
}): Promise<EncryptedQueueItem> {
  const db = await openVaultDb();
  const key = await getOrCreateDeviceKey(db);
  const encrypted = await encryptPayload(key, {
    answers: input.answers,
    durationSeconds: input.durationSeconds,
  });
  const item: EncryptedQueueItem = {
    idempotencyKey: input.idempotencyKey,
    studentUid: input.studentUid,
    instrumentCode: input.instrumentCode,
    timepoint: input.timepoint,
    collectionMethod: input.collectionMethod,
    ivBase64: encrypted.ivBase64,
    cipherBase64: encrypted.cipherBase64,
    payloadHash: encrypted.payloadHash,
    retryCount: 0,
    status: 'queued',
    createdAt: new Date().toISOString(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORES.queue, 'readwrite');
    tx.objectStore(STORES.queue).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return item;
}

export async function getQueuedEncryptedItems(): Promise<EncryptedQueueItem[]> {
  const db = await openVaultDb();
  const items = await new Promise<EncryptedQueueItem[]>((resolve, reject) => {
    const tx = db.transaction(STORES.queue, 'readonly');
    const req = tx.objectStore(STORES.queue).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return items;
}

export async function decryptQueueItemForSync(item: EncryptedQueueItem): Promise<{ answers: Record<string, number>; durationSeconds: number }> {
  const db = await openVaultDb();
  const key = await getOrCreateDeviceKey(db);
  const decrypted = await decryptPayload<{ answers: Record<string, number>; durationSeconds: number }>(
    key,
    item.ivBase64,
    item.cipherBase64,
  );
  db.close();
  return decrypted;
}

export async function acknowledgeAndPurgeQueueItem(item: EncryptedQueueItem, receipt: SyncReceiptRecord): Promise<void> {
  const db = await openVaultDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORES.queue, STORES.receipts], 'readwrite');
    tx.objectStore(STORES.queue).delete(item.idempotencyKey);
    tx.objectStore(STORES.receipts).put(receipt);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function getLocalReceipts(): Promise<SyncReceiptRecord[]> {
  const db = await openVaultDb();
  const items = await new Promise<SyncReceiptRecord[]>((resolve, reject) => {
    const tx = db.transaction(STORES.receipts, 'readonly');
    const req = tx.objectStore(STORES.receipts).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return items;
}

// Single-device rotation wipe: clears all ephemeral keys and queued response payloads if empty or requested
export async function wipeSessionVaultState(includePendingQueue = false): Promise<void> {
  const db = await openVaultDb();
  await new Promise<void>((resolve, reject) => {
    const stores = includePendingQueue ? [STORES.queue, STORES.keys] : [STORES.keys];
    const tx = db.transaction(stores, 'readwrite');
    if (includePendingQueue) tx.objectStore(STORES.queue).clear();
    tx.objectStore(STORES.keys).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}
