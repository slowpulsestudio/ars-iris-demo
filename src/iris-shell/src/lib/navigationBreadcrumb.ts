import { useLayoutEffect } from 'react';
import type { Crumb } from '../components/AppHeader/AppHeader.js';

interface Visit {
  label: string;
  href: string;
}

interface Trail {
  root: string;
  visits: Visit[];
}

let active: Trail | null = null;
let pending: Trail | null = null;

function readTrail(): Trail | null {
  const state: unknown = window.history.state;
  if (!state || typeof state !== 'object' || !('arsBreadcrumb' in state)) return null;
  const trail: unknown = state.arsBreadcrumb;
  if (!trail || typeof trail !== 'object' || !('root' in trail) || !('visits' in trail)) return null;
  if (typeof trail.root !== 'string' || !Array.isArray(trail.visits)) return null;
  const visits: Visit[] = [];
  for (const visit of trail.visits) {
    if (!visit || typeof visit !== 'object' || typeof visit.label !== 'string' || typeof visit.href !== 'string') return null;
    visits.push({ label: visit.label, href: visit.href });
  }
  return { root: trail.root, visits };
}

function writeTrail(trail: Trail): void {
  const state: unknown = window.history.state;
  const existing = state && typeof state === 'object' ? state : {};
  window.history.replaceState({ ...existing, arsBreadcrumb: trail }, '', window.location.href);
  active = trail;
}

function pageOf(href: string): string {
  return href.split('?')[0];
}

/** Called after a permitted hash navigation, before the next page renders. */
export function trackBreadcrumbNavigation(): void {
  const saved = readTrail();
  if (saved) {
    active = saved;
  } else {
    const trail = pending ?? active;
    if (trail) writeTrail(trail);
  }
  pending = null;
}

/** Keep a page's tab and other address state when returning to its breadcrumb. */
export function trackBreadcrumbReplacement(href: string): void {
  const trail = readTrail() ?? active;
  if (!trail || trail.visits.length === 0) return;
  const visits = [...trail.visits];
  visits[visits.length - 1] = { ...visits[visits.length - 1], href };
  writeTrail({ ...trail, visits });
}

export function trackBlockedBreadcrumbNavigation(): void {
  pending = null;
  if (active) writeTrail(active);
}

function labelOf(crumb: Crumb | undefined): string {
  return typeof crumb === 'string' ? crumb : crumb?.label ?? '';
}

/** Breadcrumbs follow the visited pages; browser history keeps each entry's trail. */
export function useNavigationBreadcrumb(breadcrumb: Crumb[], navigate: (href: string) => void): Crumb[] {
  const label = labelOf(breadcrumb[breadcrumb.length - 1]);
  const href = window.location.hash;
  const saved = readTrail() ?? pending ?? active;
  const root = saved?.root ?? labelOf(breadcrumb[0]);
  const visits = saved ? [...saved.visits] : [];
  if (visits.length && pageOf(visits[visits.length - 1].href) === pageOf(href)) {
    visits[visits.length - 1] = { label, href };
  } else {
    visits.push({ label, href });
  }
  const trail = { root, visits };

  useLayoutEffect(() => {
    writeTrail(trail);
  });

  return [
    ...(visits[0]?.label === root ? [] : [root]),
    ...visits.map((visit, index) => ({
      label: visit.label,
      onClick: index === visits.length - 1 ? undefined : () => {
        pending = { root, visits: visits.slice(0, index + 1) };
        navigate(visit.href);
        if (window.location.hash !== visit.href) pending = null;
      },
    })),
  ];
}
