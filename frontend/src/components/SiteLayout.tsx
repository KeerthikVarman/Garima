import React, { useState } from 'react';
import { Menu, X, Eye, ChevronRight } from 'lucide-react';
import { PROJECT_META } from '../data/garimaData';
import { Link, useRouter } from './Router';

export const PRIMARY_NAV = [
  { to: '/', label: 'Home', fullLabel: 'Home' },
  { to: '/timeline', label: 'Events', fullLabel: 'Events & Planned Activities' },
  { to: '/team', label: 'Team', fullLabel: 'Investigators & Team' },
  { to: '/architecture', label: 'Technology', fullLabel: 'Technology & Research Hub' },
  { to: '/resources', label: 'Gallery', fullLabel: 'Gallery & Resources' },
  { to: '/contact', label: 'Contact', fullLabel: 'Contact' },
];

export const ALL_NAV = PRIMARY_NAV;

export function Breadcrumbs({ trail }: { trail: Array<{ label: string; to?: string }> }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {trail.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight size={14} aria-hidden="true" />
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const { path } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const techRoutes = ['/architecture', '/medical-research', '/modules', '/methodology', '/institutions', '/ethics-safety'];
  const isActive = (to: string) => {
    if (to === '/') return path === '/';
    if (to === '/architecture') return techRoutes.some((r) => path === r || path.startsWith(`${r}/`));
    return path === to || path.startsWith(`${to}/`);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-link" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark" aria-hidden="true">
              G
            </span>
            <span className="brand-name">{PROJECT_META.shortName}</span>
          </Link>

          <nav className="nav-desktop" aria-label="Primary navigation">
            {ALL_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                title={item.fullLabel}
                className={`nav-link ${isActive(item.to) ? 'active' : ''}`}
                ariaCurrent={isActive(item.to) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <Link to="/view" className="btn btn-primary btn-sm nav-cta">
              <Eye size={14} aria-hidden="true" /> View
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              Menu
            </button>
          </div>
        </div>

        <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`} aria-label="Mobile navigation">
          <div className="mobile-nav-list">
            {ALL_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-link ${isActive(item.to) ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                {item.fullLabel}
              </Link>
            ))}
            <Link to="/view" className="btn btn-primary btn-sm mt-1" onClick={() => setMobileOpen(false)}>
              <Eye size={14} aria-hidden="true" /> View Archive
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="page-main" key={path}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="grid grid-3">
            <div>
              <h4>Project GARIMA</h4>
              <p className="text-sm" style={{ color: '#cbd5e1' }}>
                Gamified Adolescent Role-play Intervention for Mental health Awareness. Digital Health Research Platform supporting proposed ICMR multi-phase Development Research.
              </p>
              <span className="badge badge-dark mt-1">ID: {PROJECT_META.proposalId}</span>
            </div>

            <div>
              <h4>Navigation</h4>
              {ALL_NAV.map((item) => (
                <Link key={item.to} to={item.to}>
                  {item.fullLabel}
                </Link>
              ))}
            </div>

            <div>
              <h4>Quick Access</h4>
              <Link to="/view">View Collected Records (Feedback, Photos, Bills &amp; Letters)</Link>
              <Link to="/architecture">Technology, Research &amp; Ethics Hub</Link>
              <Link to="/resources">School Visit &amp; Event Photo Gallery</Link>
              <Link to="/contact">Contact Coordinating Hub</Link>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              Participating Institutions: SMVMCH · MIT · JIPMER · GVMC / DMHP Villupuram (Puducherry, Villupuram &amp; Cuddalore)
            </span>
            <span>Research prototype · Does not autonomously diagnose or replace clinical care</span>
          </div>
        </div>
      </footer>
    </>
  );
}
