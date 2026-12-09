'use client';

import { useEffect } from 'react';
import { isAnalyticsOptedOut } from '@/lib/analytics';
import { toRouteTemplate } from '@/lib/vitals/routes';

/**
 * Measures Core Web Vitals for the page the visitor landed on and sends them to `/api/vitals`
 * (published on /stats). Production deployment only (not previews or local builds); skipped for automated browsers, unknown routes and
 * visitors who opted out on /privacy. `web-vitals` is loaded after hydration, off the critical path.
 * Client navigations aren't measured: the numbers describe the page that was loaded.
 */
export function VitalsReporter() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_VERCEL_ENV !== 'production' || navigator.webdriver || isAnalyticsOptedOut()) return;
    const route = toRouteTemplate(window.location.pathname);
    if (!route) return;
    import('@/lib/vitals/reporter').then(({ startReporting }) => startReporting(route)).catch(() => {});
  }, []);

  return null;
}
