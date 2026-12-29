import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck, CalendarClock, ClipboardCheck, MessageSquare } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Link } from './Router';

export interface ProjectActivityStats {
  eventsHeld: number;
  upcomingEvents: number;
  feedbackReceived: number;
  tasksCompleted: number;
  updatedAt?: string;
}

const ZERO_STATS: ProjectActivityStats = {
  eventsHeld: 0,
  upcomingEvents: 0,
  feedbackReceived: 0,
  tasksCompleted: 0,
};

function useCountUp(target: number, active: boolean, durationMs = 650): number {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active || target <= 0) {
      setDisplay(target);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, durationMs]);

  return display;
}

interface StatCardProps {
  label: string;
  value: number;
  description: string;
  linkTo?: string;
  linkLabel?: string;
  icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
  visible: boolean;
}

function StatCard({ label, value, description, linkTo, linkLabel, icon: Icon, visible }: StatCardProps) {
  const animated = useCountUp(value, visible);

  return (
    <article className="stats-card" aria-label={`${label}: ${value}`}>
      <div className="stats-card-top">
        <span className="stats-icon-badge" aria-hidden="true">
          <Icon size={20} aria-hidden={true} />
        </span>
        <span className="stats-card-dot" aria-hidden="true" />
      </div>
      <div className="stats-card-value">{animated}</div>
      <h3 className="stats-card-label">{label}</h3>
      <p className="stats-card-desc">{description}</p>
      {linkTo && linkLabel && (
        <Link
          to={linkTo}
          className="text-xs"
          style={{
            marginTop: 'auto',
            paddingTop: '0.65rem',
            color: 'var(--g-teal)',
            fontWeight: 700,
            textDecoration: 'none',
            display: 'inline-block',
          }}
        >
          {linkLabel}
        </Link>
      )}
    </article>
  );
}

export function ProjectStatsDashboard() {
  const [stats, setStats] = useState<ProjectActivityStats>(ZERO_STATS);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest<ProjectActivityStats>('/stats/summary', { token: null })
      .then((data) => {
        if (cancelled) return;
        setStats({
          eventsHeld: Number.isFinite(data?.eventsHeld) ? Math.max(0, data.eventsHeld) : 0,
          upcomingEvents: Number.isFinite(data?.upcomingEvents) ? Math.max(0, data.upcomingEvents) : 0,
          feedbackReceived: Number.isFinite(data?.feedbackReceived) ? Math.max(0, data.feedbackReceived) : 0,
          tasksCompleted: Number.isFinite(data?.tasksCompleted) ? Math.max(0, data.tasksCompleted) : 0,
          updatedAt: data?.updatedAt,
        });
      })
      .catch(() => {
        if (!cancelled) setStats(ZERO_STATS);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cards = [
    {
      label: 'Events Held',
      value: stats.eventsHeld,
      description: 'Completed project events recorded',
      linkTo: '/timeline',
      linkLabel: 'View events →',
      icon: CalendarCheck,
    },
    {
      label: 'Upcoming Events',
      value: stats.upcomingEvents,
      description: 'Scheduled future project activities',
      linkTo: '/view?tab=upcoming',
      linkLabel: 'View upcoming →',
      icon: CalendarClock,
    },
    {
      label: 'Feedback Received',
      value: stats.feedbackReceived,
      description: 'Valid feedback submissions recorded',
      linkTo: '/view?tab=feedback',
      linkLabel: 'View feedback →',
      icon: MessageSquare,
    },
    {
      label: 'Tasks Completed',
      value: stats.tasksCompleted,
      description: 'Project tasks marked completed',
      linkTo: '/team',
      linkLabel: 'View tasks →',
      icon: ClipboardCheck,
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="section stats-dashboard-section"
      aria-labelledby="project-stats-heading"
    >
      <div className="container">
        <div className="stats-dashboard-header">
          <div>
            <h2 id="project-stats-heading" className="stats-dashboard-title">
              Dashboard
            </h2>
          </div>
          <span className="badge badge-teal">
            {loaded ? 'Live Database Counts' : 'Loading Counts…'}
          </span>
        </div>

        <div className="grid grid-4 stats-card-grid">
          {cards.map((card) => (
            <StatCard
              key={card.label}
              label={card.label}
              value={card.value}
              description={card.description}
              linkTo={card.linkTo}
              linkLabel={card.linkLabel}
              icon={card.icon}
              visible={visible && loaded}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
