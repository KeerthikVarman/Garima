import crypto from 'node:crypto';

export type GarimaRole =
  | 'STUDENT'
  | 'TEACHER'
  | 'CLINICIAN'
  | 'RESEARCH_ADMIN'
  | 'PLATFORM_ADMIN';

export interface AuthTokenPayload {
  user_id: string;
  username: string;
  full_name: string;
  role: GarimaRole;
  tenant_id: string;
  school_id: string | null;
  clinical_team_id: string | null;
  access_scope: string;
  student_uid: string | null;
  iat: number;
  exp: number;
}

// Ephemeral fallback secret for local sandbox when JWT_SECRET is unset.
// Production deployments MUST supply a strong JWT_SECRET via environment/vault.
const LOCAL_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

export function getTokenSecret(): string {
  return process.env.GARIMA_JWT_SECRET || process.env.JWT_SECRET || LOCAL_EPHEMERAL_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function base64url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

function fromBase64url(input: string): string {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  return Buffer.from(input.replaceAll('-', '+').replaceAll('_', '/') + pad, 'base64').toString('utf8');
}

export function signToken(payload: Omit<AuthTokenPayload, 'iat' | 'exp'>, ttlSeconds = 3600): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: AuthTokenPayload = { ...payload, iat: now, exp: now + ttlSeconds };
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(JSON.stringify(fullPayload));
  const sig = crypto
    .createHmac('sha256', getTokenSecret())
    .update(`${header}.${body}`)
    .digest();
  return `${header}.${body}.${base64url(sig)}`;
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    const segments = token.split('.');
    if (segments.length !== 3) return null;
    const [header, body, sig] = segments;
    const expected = base64url(
      crypto.createHmac('sha256', getTokenSecret()).update(`${header}.${body}`).digest(),
    );
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(fromBase64url(body)) as AuthTokenPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function encryptVaultValue(plainText: string): string {
  const key = crypto.createHash('sha256').update(getTokenSecret() + ':vault').digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}.${tag.toString('hex')}.${encrypted.toString('hex')}`;
}

export function decryptVaultValue(cipherEnvelope: string): string {
  const [ivHex, tagHex, dataHex] = cipherEnvelope.split('.');
  const key = crypto.createHash('sha256').update(getTokenSecret() + ':vault').digest();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const plain = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
  return plain.toString('utf8');
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}
