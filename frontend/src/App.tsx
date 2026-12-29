import React from 'react';
import { RouterProvider, useRouter, Link } from './components/Router';
import { SiteLayout } from './components/SiteLayout';
import { HomePage, TeamPage, TimelinePage } from './pages/PublicPrimaryPages';
import { ContactPage, ResourcesPage } from './pages/PublicSecondaryPages';
import { PlatformWorkflowPage } from './pages/PlatformWorkflowPage';
import { TechHubPage } from './pages/TechHubPage';
import { StaffDetailPage } from './pages/StaffDetailPage';
import { ViewArchivePage } from './pages/ViewArchivePage';

function AppRoutes() {
  const { path } = useRouter();

  let page: React.ReactNode;
  if (path === '/' || path === '/about') page = <HomePage />;
  else if (path === '/timeline') page = <TimelinePage />;
  else if (path === '/team') page = <TeamPage />;
  else if (path.startsWith('/team/')) page = <StaffDetailPage staffId={path.replace('/team/', '').split('/')[0]} />;
  else if (path === '/architecture') page = <TechHubPage initialTab="tech" />;
  else if (path === '/medical-research') page = <TechHubPage initialTab="research" />;
  else if (path === '/modules' || path.startsWith('/modules/')) page = <TechHubPage initialTab="modules" />;
  else if (path === '/methodology') page = <TechHubPage initialTab="methodology" />;
  else if (path === '/institutions') page = <TechHubPage initialTab="institutions" />;
  else if (path === '/ethics-safety') page = <TechHubPage initialTab="ethics" />;
  else if (path === '/resources') page = <ResourcesPage />;
  else if (path === '/contact') page = <ContactPage />;
  else if (path === '/view') page = <ViewArchivePage />;
  else if (path === '/platform' || path.startsWith('/platform/')) page = <PlatformWorkflowPage />;
  else {
    page = (
      <section className="section">
        <div className="container">
          <div className="card">
            <h1>Page Not Found</h1>
            <p className="muted">The requested route does not exist on Project GARIMA.</p>
            <Link to="/" className="btn btn-primary btn-sm">Return Home</Link>
          </div>
        </div>
      </section>
    );
  }

  return <SiteLayout>{page}</SiteLayout>;
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}
