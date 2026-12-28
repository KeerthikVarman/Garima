// Typed REST API client for Project GARIMA
// Stores session token ONLY in sessionStorage (tab-scoped, wiped on logout/rotation).
// Sensitive assessment answers are NEVER written to localStorage or sessionStorage.

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: 'STUDENT' | 'TEACHER' | 'CLINICIAN' | 'RESEARCH_ADMIN' | 'PLATFORM_ADMIN';
  tenantId: string;
  schoolId: string | null;
  clinicalTeamId: string | null;
  accessScope: string;
  studentUid: string | null;
}

const TOKEN_KEY = 'garima_session_token';
const USER_KEY = 'garima_session_user';

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function setSession(token: string, user: AuthUser): void {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<T> {
  const token = options.token !== undefined ? options.token : getStoredToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${endpoint}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const msg = json?.message || json?.error || `Request failed with status ${res.status}`;
    throw new ApiError(res.status, Array.isArray(msg) ? msg.join('; ') : String(msg));
  }
  return json as T;
}
