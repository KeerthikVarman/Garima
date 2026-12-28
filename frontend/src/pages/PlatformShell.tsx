import React, { useState } from 'react';
import {
  ClipboardList,
  FileBarChart2,
  Home,
  LogOut,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
  Lock,
} from 'lucide-react';
import {
  AuthUser,
  apiRequest,
  clearSession,
  getStoredUser,
  setSession,
} from '../lib/api';
import { wipeSessionVaultState } from '../offline/encryptedStore';
import { Link, useRouter } from '../components/Router';

const DEMO_ACCOUNTS = [
  { u: 'student_demo', p: 'GarimaStudent!2026', role: 'Student (UID GRM-S1-001)', mfa: false },
  { u: 'teacher_demo', p: 'GarimaTeacher!2026', role: 'Teacher (Masked Alerts Only)', mfa: false },
  { u: 'clinician_demo', p: 'GarimaClinician!2026', role: 'Clinician (MFA: 246810)', mfa: true },
  { u: 'research_demo', p: 'GarimaResearch!2026', role: 'Research Admin (MFA: 246810)', mfa: true },
  { u: 'admin_demo', p: 'GarimaAdmin!2026', role: 'Platform Admin (MFA: 246810)', mfa: true },
];

export function defaultRouteForRole(role: AuthUser['role']): string {
  switch (role) {
    case 'STUDENT':
      return '/platform/student';
    case 'TEACHER':
      return '/platform/teacher';
    case 'CLINICIAN':
      return '/platform/clinician';
    case 'RESEARCH_ADMIN':
      return '/platform/admin';
    case 'PLATFORM_ADMIN':
      return '/platform/admin';
  }
}

export function PlatformLoginPage({ onLogin }: { onLogin: (user: AuthUser) => void }) {
  const { navigate } = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mfaTicket, setMfaTicket] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        token: null,
        body: { username, password },
      });
      if (res.mfaRequired) {
        setMfaTicket(res.mfaTicket);
      } else {
        setSession(res.accessToken, res.user);
        onLogin(res.user);
        navigate(defaultRouteForRole(res.user.role));
      }
    } catch (err: any) {
      setError(err?.message || 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleMfa(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaTicket) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/auth/mfa/verify', {
        method: 'POST',
        token: mfaTicket,
        body: { code: mfaCode },
      });
      setSession(res.accessToken, res.user);
      onLogin(res.user);
      navigate(defaultRouteForRole(res.user.role));
    } catch (err: any) {
      setError(err?.message || 'MFA verification failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container section">
      <div className="callout callout-warn mb-3">
        <strong>Local Software Sandbox:</strong> All accounts below use synthetic demo records for architecture verification. No real adolescent data is stored here.
      </div>

      <div className="grid grid-2 gap-4">
        <div className="card card-navy-accent">
          <div className="flex items-center gap-2 mb-2">
            <Lock size={20} color="#0f766e" aria-hidden="true" />
            <h1 className="mb-0" style={{ fontSize: '1.55rem' }}>Platform Shell — Sign In</h1>
          </div>
          <p className="text-sm muted">
            No public student self-registration is permitted. Adult privileged roles (Clinician, Research Admin, Platform Admin) require MFA verification.
          </p>

          {!mfaTicket ? (
            <form onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="login-user">Username</label>
                <input id="login-user" className="input" required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="login-pass">Password</label>
                <input id="login-pass" type="password" className="input" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              {error && <div className="callout callout-danger mb-2 text-sm">{error}</div>}
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleMfa}>
              <div className="callout mb-2 text-sm">
                <strong>MFA Verification Required.</strong> Sandbox demo code: <code className="mono">246810</code>
              </div>
              <div className="field">
                <label htmlFor="mfa-code">6-digit MFA Code</label>
                <input id="mfa-code" className="input mono" required maxLength={12} value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} />
              </div>
              {error && <div className="callout callout-danger mb-2 text-sm">{error}</div>}
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying…' : 'Verify & Continue'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => { setMfaTicket(null); setMfaCode(''); setError(''); }}>
                  Back
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="card card-accent">
          <h2>Sandbox Demo Accounts</h2>
          <p className="text-xs muted mb-2">Click any row to populate credentials for testing role isolation and permissions.</p>
          <div className="flex" style={{ flexDirection: 'column', gap: '0.5rem' }}>
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.u}
                type="button"
                className="btn btn-outline"
                style={{ justifyContent: 'space-between', textAlign: 'left', fontWeight: 500 }}
                onClick={() => {
                  setMfaTicket(null);
                  setUsername(acc.u);
                  setPassword(acc.p);
                  setError('');
                }}
              >
                <span>
                  <strong className="mono">{acc.u}</strong>
                  <span className="text-xs muted" style={{ display: 'block' }}>{acc.role}</span>
                </span>
                <span className="badge badge-teal">Fill</span>
              </button>
            ))}
          </div>
          <Link to="/" className="btn btn-outline btn-sm mt-3">← Back to Public Research Website</Link>
        </div>
      </div>
    </div>
  );
}

export function PortalShell({
  user,
  onLogout,
  children,
}: {
  user: AuthUser;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const { path, navigate } = useRouter();

  const navItems = [
    { to: '/platform/student', label: 'Student Assessment PWA', icon: ClipboardList, roles: ['STUDENT', 'TEACHER', 'RESEARCH_ADMIN'] },
    { to: '/platform/teacher', label: 'Teacher Portal (Masked)', icon: Users, roles: ['TEACHER'] },
    { to: '/platform/clinician', label: 'Clinician Portal', icon: Stethoscope, roles: ['CLINICIAN'] },
    { to: '/platform/admin', label: 'Admin & Onboarding', icon: ShieldCheck, roles: ['RESEARCH_ADMIN', 'PLATFORM_ADMIN'] },
    { to: '/platform/proxy', label: 'Proxy Entry & Reports', icon: FileBarChart2, roles: ['TEACHER', 'CLINICIAN', 'RESEARCH_ADMIN'] },
  ].filter((i) => i.roles.includes(user.role));

  async function handleLogout() {
    clearSession();
    try {
      await wipeSessionVaultState(false);
    } catch {
      // ignore IndexedDB unavailable
    }
    onLogout();
    navigate('/platform');
  }

  return (
    <div className="portal-layout">
      <aside className="portal-sidebar" aria-label="Platform portal navigation">
        <div>
          <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 800, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="brand-mark" style={{ background: '#0f766e', color: '#fff', width: 30, height: 30, fontSize: '0.9rem' }}>G</span>
            GARIMA Platform
          </Link>
          <span className="text-xs" style={{ color: '#94a3b8', display: 'block', marginTop: 6 }}>
            Sandbox · {user.role}
          </span>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 8, padding: '0.7rem 0.85rem' }}>
          <div className="flex items-center gap-2">
            <UserCheck size={15} color="#5eead4" aria-hidden="true" />
            <strong className="text-sm" style={{ color: '#fff' }}>{user.fullName}</strong>
          </div>
          <span className="text-xs mono" style={{ color: '#cbd5e1' }}>@{user.username}</span>
          {user.studentUid && <span className="badge badge-dark mt-1" style={{ display: 'inline-flex' }}>UID: {user.studentUid}</span>}
        </div>

        <nav className="flex" style={{ flexDirection: 'column', gap: '0.3rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className={`portal-nav-link ${path === item.to ? 'active' : ''}`}>
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <Link to="/" className="portal-nav-link">
            <Home size={16} aria-hidden="true" />
            Public Website
          </Link>
          <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>
            <LogOut size={15} aria-hidden="true" /> Clean Logout
          </button>
        </div>
      </aside>

      <div className="portal-content">
        <div className="callout callout-warn mb-3 text-xs">
          <strong>Sandbox Mode:</strong> API enforces strict RBAC/ABAC &amp; tenant isolation. Data shown here is synthetic software verification data — not real clinical results.
        </div>
        {children}
      </div>
    </div>
  );
}

export function useCurrentUserState(): [AuthUser | null, (u: AuthUser | null) => void] {
  return useState<AuthUser | null>(() => getStoredUser());
}
